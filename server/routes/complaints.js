import { Router } from 'express';
import {
  queryAll,
  queryOne,
  execute,
  executeNoSave,
  runTransaction,
  mapComplaintRow,
  mapAssetRow
} from '../db.js';
import {
  getDistanceMeters,
  nextTicketSequence,
  createLinkedWorkOrder
} from '../services/workOrders.js';
import { broadcast } from '../events.js';

const router = Router();

// GET all complaints
router.get('/', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM complaints ORDER BY submitted_at DESC').map(mapComplaintRow);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new complaint (Server is single source of truth)
router.post('/', (req, res) => {
  try {
    const c = req.body;
    const now = new Date();
    const submittedAt = now.toISOString();
    const lat = Number(c.coordinates?.[0] ?? 21.8974);
    const lng = Number(c.coordinates?.[1] ?? 83.3950);
    const category = c.category || 'road';
    const urgency = c.urgency || 'medium';

    const result = runTransaction(() => {
      const { id, ticketNumber } = nextTicketSequence();

      // Calculate SLA deadline from categories table
      const catRow = queryOne('SELECT * FROM categories WHERE id = ?', [category]);
      const slaHours = catRow
        ? Number(catRow.default_sla_hours)
        : category === 'drain'
        ? 24
        : category === 'streetlight'
        ? 12
        : 48;
      const slaDeadline = new Date(now.getTime() + slaHours * 3600000).toISOString();

      // Auto-match asset if none supplied: nearest asset of same category within 350m
      let matchedAssetId = c.assetId || null;
      if (!matchedAssetId) {
        const candidates = queryAll('SELECT * FROM assets WHERE category = ?', [category]);
        let bestDist = 350;
        for (const a of candidates) {
          const d = getDistanceMeters(lat, lng, Number(a.lat), Number(a.lng));
          if (d <= bestDist) {
            bestDist = d;
            matchedAssetId = a.id;
          }
        }
      }

      executeNoSave(`
        INSERT INTO complaints (
          id, ticket_number, title, description, category, ward_id, ward_name,
          asset_id, citizen_name, phone, lat, lng, urgency, status,
          submitted_at, upvotes, photo_url, citizen_id, sla_deadline, resolved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        id,
        ticketNumber,
        c.title || 'Civic Grievance',
        c.description || '',
        category,
        c.wardId || 1,
        c.wardName || `Ward ${c.wardId || 1}`,
        matchedAssetId,
        c.citizenName || 'Citizen Resident',
        c.phone || '',
        lat,
        lng,
        urgency,
        'Submitted',
        submittedAt,
        1,
        c.photoUrl || null,
        c.citizenId || null,
        slaDeadline,
        null
      ]);

      let updatedAsset = null;
      let createdWorkOrder = null;

      if (matchedAssetId) {
        executeNoSave(
          'UPDATE assets SET citizen_complaint_count = COALESCE(citizen_complaint_count, 0) + 1 WHERE id = ?',
          [matchedAssetId]
        );

        const assetRow = queryOne('SELECT * FROM assets WHERE id = ?', [matchedAssetId]);
        if (assetRow) {
          const critThreshRow = queryOne("SELECT value FROM system_settings WHERE key = 'criticalComplaintsThreshold'");
          const critThresh = critThreshRow ? Number(critThreshRow.value) : 3;

          if (Number(assetRow.citizen_complaint_count) >= critThresh || urgency === 'high') {
            const newScore = Math.min(100, Number(assetRow.priority_score || 50) + 15);
            executeNoSave(`
              UPDATE assets
              SET condition = 'critical', is_high_priority_gap = 1, priority_score = ?
              WHERE id = ?
            `, [newScore, matchedAssetId]);
          }

          const complaintRow = queryOne('SELECT * FROM complaints WHERE id = ?', [id]);
          createdWorkOrder = createLinkedWorkOrder({
            complaintRow,
            assetRow,
            user: req.user
          });
          updatedAsset = mapAssetRow(queryOne('SELECT * FROM assets WHERE id = ?', [matchedAssetId]));
        }
      }

      const finalComplaint = mapComplaintRow(queryOne('SELECT * FROM complaints WHERE id = ?', [id]));
      return {
        complaint: finalComplaint,
        asset: updatedAsset,
        workOrder: createdWorkOrder
      };
    });

    broadcast('complaint.created', result);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH complaint status
router.patch('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, assetId } = req.body;

    const existing = queryOne('SELECT * FROM complaints WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Complaint not found' });

    const newStatus = status || existing.status;
    const resolvedAt = newStatus === 'Resolved' ? new Date().toISOString() : existing.resolved_at;
    const linkedAsset = assetId !== undefined ? assetId : existing.asset_id;

    execute(`
      UPDATE complaints
      SET status = ?, resolved_at = ?, asset_id = ?
      WHERE id = ?
    `, [newStatus, resolvedAt, linkedAsset, id]);

    const updated = mapComplaintRow(queryOne('SELECT * FROM complaints WHERE id = ?', [id]));
    broadcast('complaint.updated', { complaint: updated });
    res.json({ success: true, complaint: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST upvote
router.post('/:id/upvote', (req, res) => {
  try {
    const { id } = req.params;
    execute('UPDATE complaints SET upvotes = upvotes + 1 WHERE id = ?', [id]);
    const updated = mapComplaintRow(queryOne('SELECT * FROM complaints WHERE id = ?', [id]));
    broadcast('complaint.updated', { complaint: updated });
    res.json({ success: true, upvotes: updated ? updated.upvotes : 1, complaint: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST link to asset (also escalates & auto-creates work order)
router.post('/:id/link', (req, res) => {
  try {
    const { id } = req.params;
    const { assetId } = req.body;
    if (!assetId) return res.status(400).json({ error: 'assetId is required' });

    const result = runTransaction(() => {
      const existing = queryOne('SELECT * FROM complaints WHERE id = ?', [id]);
      if (!existing) return null;

      executeNoSave('UPDATE complaints SET asset_id = ? WHERE id = ?', [assetId, id]);
      executeNoSave(
        'UPDATE assets SET citizen_complaint_count = COALESCE(citizen_complaint_count, 0) + 1 WHERE id = ?',
        [assetId]
      );

      const assetRow = queryOne('SELECT * FROM assets WHERE id = ?', [assetId]);
      let createdWorkOrder = null;
      if (assetRow) {
        const critThreshRow = queryOne("SELECT value FROM system_settings WHERE key = 'criticalComplaintsThreshold'");
        const critThresh = critThreshRow ? Number(critThreshRow.value) : 3;

        if (Number(assetRow.citizen_complaint_count) >= critThresh || existing.urgency === 'high') {
          const newScore = Math.min(100, Number(assetRow.priority_score || 50) + 15);
          executeNoSave(`
            UPDATE assets
            SET condition = 'critical', is_high_priority_gap = 1, priority_score = ?
            WHERE id = ?
          `, [newScore, assetId]);
        }

        const complaintRow = queryOne('SELECT * FROM complaints WHERE id = ?', [id]);
        createdWorkOrder = createLinkedWorkOrder({
          complaintRow,
          assetRow,
          user: req.user
        });
      }

      return {
        complaint: mapComplaintRow(queryOne('SELECT * FROM complaints WHERE id = ?', [id])),
        asset: mapAssetRow(queryOne('SELECT * FROM assets WHERE id = ?', [assetId])),
        workOrder: createdWorkOrder
      };
    });

    if (!result) return res.status(404).json({ error: 'Complaint not found' });

    broadcast('complaint.updated', result);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
