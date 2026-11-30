import { Router } from 'express';
import { queryAll, queryOne, execute } from '../db.js';
import { requireRole } from '../auth.js';

const router = Router();

// GET all work orders
router.get('/', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM work_orders ORDER BY created_at DESC').map(w => ({
      id: w.id,
      workOrderNumber: w.work_order_number,
      title: w.title,
      description: w.description,
      assetId: w.asset_id,
      assetName: w.asset_name,
      category: w.category,
      wardId: w.ward_id,
      wardName: w.ward_name,
      status: w.status,
      priority: w.priority,
      estimatedBudget: w.estimated_budget,
      actualCost: w.actual_cost,
      assignedContractor: w.assigned_contractor,
      engineerInCharge: w.engineer_in_charge,
      createdAt: w.created_at,
      dueDate: w.due_date,
      resolvedAt: w.resolved_at,
      approvalStatus: w.approval_status || 'APPROVED',
      progressLogs: JSON.parse(w.progress_logs_json || '[]')
    }));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create work order
router.post('/', (req, res) => {
  try {
    const wo = req.body;
    const id = wo.id || `WO-${Date.now().toString(36).toUpperCase()}`;
    const workOrderNumber = wo.workOrderNumber || `WO-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    // Check system threshold for high cost
    const thresholdRow = queryOne("SELECT value FROM system_settings WHERE key = 'approvalCostThresholdInr'");
    const threshold = thresholdRow ? Number(thresholdRow.value) : 25000;
    const estBudget = Number(wo.estimatedBudget || 0);

    // If budget > threshold, requires commissioner approval
    const approvalStatus = estBudget > threshold ? 'PENDING_APPROVAL' : 'APPROVED';

    const initialLog = {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'assigned',
      note: `Work order logged. Assigned to ${wo.assignedContractor || 'Rapid Response Gang'}.`,
      updatedBy: req.user?.fullName || 'Municipal Dispatcher',
      role: req.user?.role || 'Dispatcher'
    };

    execute(`
      INSERT INTO work_orders (
        id, work_order_number, title, description, asset_id, asset_name,
        category, ward_id, ward_name, status, priority, estimated_budget,
        actual_cost, assigned_contractor, engineer_in_charge, created_at,
        due_date, resolved_at, approval_status, progress_logs_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      workOrderNumber,
      wo.title,
      wo.description || '',
      wo.assetId,
      wo.assetName || 'Municipal Asset',
      wo.category || 'road',
      wo.wardId || 1,
      wo.wardName || `Ward ${wo.wardId || 1}`,
      wo.status || 'assigned',
      wo.priority || 'high',
      estBudget,
      null,
      wo.assignedContractor || 'Raigarh ULB Rapid Response Maintenance Gang',
      wo.engineerInCharge || req.user?.fullName || 'Er. Rakesh Verma',
      now,
      wo.dueDate || new Date(Date.now() + 3 * 86400000).toISOString(),
      null,
      approvalStatus,
      JSON.stringify([initialLog])
    ]);

    // Link to asset if assetId provided
    if (wo.assetId) {
      execute('UPDATE assets SET linked_work_order_id = ? WHERE id = ?', [id, wo.assetId]);
    }

    const created = queryOne('SELECT * FROM work_orders WHERE id = ?', [id]);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH work order status / progress
router.patch('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, actualSpent } = req.body;

    const existing = queryOne('SELECT * FROM work_orders WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Work order not found' });

    const newStatus = status || existing.status;
    const resolvedAt = newStatus === 'resolved' ? new Date().toISOString() : existing.resolved_at;
    const newActualCost = actualSpent !== undefined ? Number(actualSpent) : existing.actual_cost;

    const logs = JSON.parse(existing.progress_logs_json || '[]');
    if (note) {
      logs.push({
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: newStatus,
        note,
        updatedBy: req.user?.fullName || 'Field Engineer',
        role: req.user?.role || 'Field Engineer'
      });
    }

    execute(`
      UPDATE work_orders
      SET status = ?, resolved_at = ?, actual_cost = ?, progress_logs_json = ?
      WHERE id = ?
    `, [newStatus, resolvedAt, newActualCost, JSON.stringify(logs), id]);

    // If work order is resolved, mark underlying asset condition back to 'good' and field verified!
    if (newStatus === 'resolved' && existing.asset_id) {
      const today = new Date().toISOString().slice(0, 10);
      execute(`
        UPDATE assets
        SET condition = 'good', is_high_priority_gap = 0,
            provenance = 'FIELD_VERIFIED', verified_by = ?, verified_date = ?
        WHERE id = ?
      `, [req.user?.fullName || 'Verified by Field Engineer', today, existing.asset_id]);

      // Resolve linked complaints for this asset
      execute(`
        UPDATE complaints
        SET status = 'Resolved', resolved_at = ?
        WHERE asset_id = ?
      `, [new Date().toISOString(), existing.asset_id]);
    }

    res.json({ success: true, id, status: newStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST bulk updates (Bulk Assign, Bulk Priority, Bulk Due Date)
router.post('/bulk', (req, res) => {
  try {
    const { ids, action, value } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'ids array is required' });
    }

    for (const id of ids) {
      if (action === 'assign_contractor') {
        execute('UPDATE work_orders SET assigned_contractor = ? WHERE id = ?', [String(value), id]);
      } else if (action === 'set_priority') {
        execute('UPDATE work_orders SET priority = ? WHERE id = ?', [String(value), id]);
      } else if (action === 'update_due_date') {
        execute('UPDATE work_orders SET due_date = ? WHERE id = ?', [String(value), id]);
      } else if (action === 'set_status') {
        execute('UPDATE work_orders SET status = ? WHERE id = ?', [String(value), id]);
      }
    }

    res.json({ success: true, count: ids.length, action, value });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Commissioner Approval Queue Endpoints
router.post('/:id/approve', requireRole(['ADMIN_COMMISSIONER']), (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const existing = queryOne('SELECT * FROM work_orders WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Work order not found' });

    const logs = JSON.parse(existing.progress_logs_json || '[]');
    logs.push({
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: existing.status,
      note: `Approved by Municipal Commissioner. Notes: ${notes || 'Executive budget allocation authorized.'}`,
      updatedBy: req.user.fullName,
      role: 'Municipal Commissioner'
    });

    execute(`
      UPDATE work_orders
      SET approval_status = 'APPROVED', progress_logs_json = ?
      WHERE id = ?
    `, [JSON.stringify(logs), id]);

    res.json({ success: true, id, approvalStatus: 'APPROVED' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/reject', requireRole(['ADMIN_COMMISSIONER']), (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const existing = queryOne('SELECT * FROM work_orders WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Work order not found' });

    const logs = JSON.parse(existing.progress_logs_json || '[]');
    logs.push({
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: existing.status,
      note: `Revision Requested / Rejected by Municipal Commissioner. Reason: ${reason || 'Budget or scope requires field re-survey.'}`,
      updatedBy: req.user.fullName,
      role: 'Municipal Commissioner'
    });

    execute(`
      UPDATE work_orders
      SET approval_status = 'REJECTED', progress_logs_json = ?
      WHERE id = ?
    `, [JSON.stringify(logs), id]);

    res.json({ success: true, id, approvalStatus: 'REJECTED' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
