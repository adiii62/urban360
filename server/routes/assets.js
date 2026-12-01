import { Router } from 'express';
import { queryAll, queryOne, execute, mapAssetRow } from '../db.js';
import { requireRole } from '../auth.js';
import { broadcast } from '../events.js';

const router = Router();

// GET all assets
router.get('/', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM assets ORDER BY id ASC').map(a => ({
      id: a.id,
      assetCode: a.asset_code,
      name: a.name,
      category: a.category,
      wardId: a.ward_id,
      wardName: a.ward_name,
      coordinates: [a.lat, a.lng],
      landUseZone: a.land_use_zone,
      condition: a.condition,
      lastSurveyDate: a.last_survey_date,
      inspectorName: a.inspector_name,
      estimatedRepairCost: a.estimated_repair_cost,
      specifications: JSON.parse(a.specifications_json || '{}'),
      isHighPriorityGap: Boolean(a.is_high_priority_gap),
      priorityScore: a.priority_score,
      priorityReason: a.priority_reason,
      linkedWorkOrderId: a.linked_work_order_id,
      citizenComplaintCount: a.citizen_complaint_count,
      photoUrl: a.photo_url,
      notes: a.notes,
      provenance: a.provenance,
      verifiedBy: a.verified_by,
      verifiedDate: a.verified_date,
      importBatchId: a.import_batch_id
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new asset
router.post('/', requireRole(['ADMIN_COMMISSIONER', 'TOWN_PLANNER', 'FIELD_ENGINEER']), (req, res) => {
  try {
    const a = req.body;
    const id = a.id || `AST-${Date.now().toString(36).toUpperCase()}`;
    const code = a.assetCode || `${a.category.slice(0, 3).toUpperCase()}-W0${a.wardId}-${Math.floor(100 + Math.random() * 900)}`;

    execute(`
      INSERT INTO assets (
        id, asset_code, name, category, ward_id, ward_name, lat, lng,
        land_use_zone, condition, last_survey_date, inspector_name,
        estimated_repair_cost, specifications_json, is_high_priority_gap,
        priority_score, priority_reason, linked_work_order_id,
        citizen_complaint_count, photo_url, notes, provenance,
        verified_by, verified_date, import_batch_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      code,
      a.name,
      a.category,
      a.wardId,
      a.wardName || `Ward ${a.wardId}`,
      a.coordinates[0],
      a.coordinates[1],
      a.landUseZone || 'Residential',
      a.condition || 'good',
      a.lastSurveyDate || new Date().toISOString().slice(0, 10),
      a.inspectorName || req.user.fullName,
      a.estimatedRepairCost || 0,
      JSON.stringify(a.specifications || {}),
      a.isHighPriorityGap ? 1 : 0,
      a.priorityScore || 50,
      a.priorityReason || '',
      a.linkedWorkOrderId || null,
      a.citizenComplaintCount || 0,
      a.photoUrl || null,
      a.notes || '',
      a.provenance || 'FIELD_VERIFIED',
      req.user.fullName,
      new Date().toISOString().slice(0, 10),
      a.importBatchId || 'BATCH-MANUAL'
    ]);

    const created = queryOne('SELECT * FROM assets WHERE id = ?', [id]);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH asset condition or notes (Officials only)
router.patch('/:id', requireRole(['ADMIN_COMMISSIONER', 'TOWN_PLANNER', 'FIELD_ENGINEER']), (req, res) => {
  try {
    const { id } = req.params;
    const { condition, notes, inspectorName } = req.body;

    const existing = queryOne('SELECT * FROM assets WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Asset not found' });

    const newCondition = condition || existing.condition;
    const newNotes = notes !== undefined ? notes : existing.notes;
    const isGap = newCondition === 'critical' ? 1 : 0;
    const today = new Date().toISOString().slice(0, 10);
    const surveyor = inspectorName || req.user?.fullName || existing.inspector_name;

    execute(`
      UPDATE assets
      SET condition = ?, notes = ?, is_high_priority_gap = ?,
          last_survey_date = ?, inspector_name = ?,
          provenance = 'FIELD_VERIFIED', verified_by = ?, verified_date = ?
      WHERE id = ?
    `, [newCondition, newNotes, isGap, today, surveyor, surveyor, today, id]);

    res.json({ success: true, id, condition: newCondition });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST bulk verify assets (Officials only)
router.post('/bulk-verify', requireRole(['ADMIN_COMMISSIONER', 'TOWN_PLANNER', 'FIELD_ENGINEER']), (req, res) => {
  try {
    const { assetIds, surveyorName } = req.body;
    if (!Array.isArray(assetIds) || assetIds.length === 0) {
      return res.status(400).json({ error: 'assetIds array is required' });
    }

    const surveyor = surveyorName || req.user?.fullName || 'Field Surveyor';
    const today = new Date().toISOString().slice(0, 10);

    for (const id of assetIds) {
      execute(`
        UPDATE assets
        SET provenance = 'FIELD_VERIFIED', verified_by = ?, verified_date = ?
        WHERE id = ?
      `, [surveyor, today, id]);
    }

    res.json({ success: true, count: assetIds.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST citizen asset condition flag (Citizen & Officer workflow)
router.post('/:id/flag', (req, res) => {
  try {
    const { id } = req.params;
    const { reason, urgency = 'medium' } = req.body || {};

    if (!reason || typeof reason !== 'string' || !reason.trim()) {
      return res.status(422).json({ error: 'Validation failed: reason is required.' });
    }
    if (!['high', 'medium', 'low'].includes(urgency)) {
      return res.status(422).json({ error: 'Validation failed: urgency must be high, medium, or low.' });
    }

    const existing = queryOne('SELECT * FROM assets WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Asset not found' });

    const newCount = Number(existing.citizen_complaint_count || 0) + 1;
    const critThreshRow = queryOne("SELECT value FROM system_settings WHERE key = 'criticalComplaintsThreshold'");
    const critThresh = critThreshRow ? Number(critThreshRow.value) : 3;

    const shouldEscalate = urgency === 'high' || newCount >= critThresh;
    const newCondition = shouldEscalate ? 'critical' : existing.condition;
    const isGap = shouldEscalate ? 1 : existing.is_high_priority_gap;
    const newScore = shouldEscalate ? Math.min(100, Number(existing.priority_score || 50) + 15) : existing.priority_score;

    execute(`
      UPDATE assets
      SET citizen_complaint_count = ?, condition = ?, is_high_priority_gap = ?, priority_score = ?,
          notes = ?
      WHERE id = ?
    `, [newCount, newCondition, isGap, newScore, `${existing.notes ? existing.notes + ' | ' : ''}Citizen Flag: ${reason.trim()}`, id]);

    const updated = mapAssetRow(queryOne('SELECT * FROM assets WHERE id = ?', [id]));
    broadcast('asset.updated', { asset: updated });
    res.json({ success: true, asset: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
