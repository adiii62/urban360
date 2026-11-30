import { Router } from 'express';
import { queryAll, queryOne, execute } from '../db.js';
import { requireRole } from '../auth.js';

const router = Router();

// GET all batches
router.get('/', (req, res) => {
  try {
    const batches = queryAll('SELECT * FROM import_batches ORDER BY timestamp DESC').map(b => ({
      id: b.id,
      fileName: b.file_name,
      uploadedBy: b.uploaded_by,
      timestamp: b.timestamp,
      recordCount: b.record_count,
      status: b.status,
      notes: b.notes
    }));
    res.json(batches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST import batch (upload rows)
router.post('/', requireRole(['ADMIN_COMMISSIONER', 'TOWN_PLANNER']), (req, res) => {
  try {
    const { fileName, assets, notes } = req.body;
    if (!Array.isArray(assets) || assets.length === 0) {
      return res.status(400).json({ error: 'assets array is required' });
    }

    const batchId = `BATCH-${Date.now().toString(36).toUpperCase()}`;
    const timestamp = new Date().toISOString();
    const uploader = req.user?.fullName || 'Municipal Administrator';

    // 1. Insert batch record
    execute(`
      INSERT INTO import_batches (id, file_name, uploaded_by, timestamp, record_count, status, notes)
      VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?)
    `, [batchId, fileName || 'municipal_import.csv', uploader, timestamp, assets.length, notes || '']);

    // 2. Insert all rows into assets tagged with batchId
    for (const a of assets) {
      const id = a.id || `AST-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
      const code = a.assetCode || `${(a.category || 'AST').slice(0, 3).toUpperCase()}-W0${a.wardId || 1}-${Math.floor(100 + Math.random() * 900)}`;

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
        a.name || 'Imported Asset',
        a.category || 'road',
        a.wardId || 1,
        a.wardName || `Ward ${a.wardId || 1}`,
        a.coordinates ? a.coordinates[0] : 21.8974,
        a.coordinates ? a.coordinates[1] : 83.3950,
        a.landUseZone || 'Residential',
        a.condition || 'good',
        a.lastSurveyDate || new Date().toISOString().slice(0, 10),
        a.inspectorName || uploader,
        a.estimatedRepairCost || 0,
        JSON.stringify(a.specifications || {}),
        a.isHighPriorityGap ? 1 : 0,
        a.priorityScore || 50,
        a.priorityReason || '',
        null,
        0,
        null,
        a.notes || '',
        'LEGACY_CSV',
        null,
        null,
        batchId
      ]);
    }

    res.status(201).json({
      success: true,
      batchId,
      recordCount: assets.length,
      status: 'ACTIVE'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST rollback batch
router.post('/:id/rollback', requireRole(['ADMIN_COMMISSIONER']), (req, res) => {
  try {
    const { id } = req.params;
    const batch = queryOne('SELECT * FROM import_batches WHERE id = ?', [id]);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });

    if (batch.status === 'ROLLED_BACK') {
      return res.status(400).json({ error: 'Batch is already rolled back' });
    }

    // 1. Delete all assets imported in this batch
    execute('DELETE FROM assets WHERE import_batch_id = ?', [id]);

    // 2. Mark batch status as ROLLED_BACK
    execute("UPDATE import_batches SET status = 'ROLLED_BACK' WHERE id = ?", [id]);

    res.json({
      success: true,
      batchId: id,
      message: `Batch ${id} cleanly rolled back. Deleted ${batch.record_count} associated assets from database.`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
