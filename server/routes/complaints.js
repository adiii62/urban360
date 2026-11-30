import { Router } from 'express';
import { queryAll, queryOne, execute } from '../db.js';

const router = Router();

// GET all complaints
router.get('/', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM complaints ORDER BY submitted_at DESC').map(c => ({
      id: c.id,
      ticketNumber: c.ticket_number,
      title: c.title,
      description: c.description,
      category: c.category,
      wardId: c.ward_id,
      wardName: c.ward_name,
      assetId: c.asset_id,
      citizenName: c.citizen_name,
      phone: c.phone,
      coordinates: [c.lat, c.lng],
      urgency: c.urgency,
      status: c.status,
      submittedAt: c.submitted_at,
      upvotes: c.upvotes,
      photoUrl: c.photo_url,
      citizenId: c.citizen_id,
      slaDeadline: c.sla_deadline,
      resolvedAt: c.resolved_at
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new complaint
router.post('/', (req, res) => {
  try {
    const c = req.body;
    const id = c.id || `COMP-${Date.now().toString(36).toUpperCase()}`;
    const ticketNumber = c.ticketNumber || `RMC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const submittedAt = c.submittedAt || now.toISOString();

    // Calculate SLA deadline based on category SLA
    const catRow = queryOne('SELECT * FROM categories WHERE id = ?', [c.category]);
    const slaHours = catRow ? catRow.default_sla_hours : (c.category === 'drain' ? 24 : c.category === 'streetlight' ? 12 : 48);
    const slaDeadline = new Date(now.getTime() + slaHours * 3600000).toISOString();

    execute(`
      INSERT INTO complaints (
        id, ticket_number, title, description, category, ward_id, ward_name,
        asset_id, citizen_name, phone, lat, lng, urgency, status,
        submitted_at, upvotes, photo_url, citizen_id, sla_deadline, resolved_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      ticketNumber,
      c.title,
      c.description,
      c.category,
      c.wardId,
      c.wardName || `Ward ${c.wardId}`,
      c.assetId || null,
      c.citizenName,
      c.phone,
      c.coordinates[0],
      c.coordinates[1],
      c.urgency || 'medium',
      c.status || 'Submitted',
      submittedAt,
      c.upvotes || 0,
      c.photoUrl || null,
      c.citizenId || null,
      slaDeadline,
      null
    ]);

    // If linked to asset, increment complaint count on asset
    if (c.assetId) {
      execute(`
        UPDATE assets
        SET citizen_complaint_count = citizen_complaint_count + 1
        WHERE id = ?
      `, [c.assetId]);
    }

    const created = queryOne('SELECT * FROM complaints WHERE id = ?', [id]);
    res.status(201).json(created);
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

    res.json({ success: true, id, status: newStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST upvote
router.post('/:id/upvote', (req, res) => {
  try {
    const { id } = req.params;
    execute('UPDATE complaints SET upvotes = upvotes + 1 WHERE id = ?', [id]);
    const updated = queryOne('SELECT upvotes FROM complaints WHERE id = ?', [id]);
    res.json({ success: true, upvotes: updated ? updated.upvotes : 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST link to asset
router.post('/:id/link', (req, res) => {
  try {
    const { id } = req.params;
    const { assetId } = req.body;
    if (!assetId) return res.status(400).json({ error: 'assetId is required' });

    execute('UPDATE complaints SET asset_id = ? WHERE id = ?', [assetId, id]);
    execute('UPDATE assets SET citizen_complaint_count = citizen_complaint_count + 1 WHERE id = ?', [assetId]);

    res.json({ success: true, complaintId: id, assetId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
