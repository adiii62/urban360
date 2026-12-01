import { Router } from 'express';
import {
  queryAll,
  queryOne,
  execute,
  runTransaction,
  mapWorkOrderRow
} from '../db.js';
import { requireRole } from '../auth.js';
import {
  nextWorkOrderSequence,
  resolveWorkOrderCascade
} from '../services/workOrders.js';
import { broadcast } from '../events.js';

const router = Router();

// GET all work orders
router.get('/', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM work_orders ORDER BY created_at DESC').map(mapWorkOrderRow);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create work order
router.post('/', (req, res) => {
  try {
    const wo = req.body;
    const seq = nextWorkOrderSequence();
    const id = wo.id || seq.id;
    const workOrderNumber = wo.workOrderNumber || seq.workOrderNumber;
    const now = new Date().toISOString();

    const thresholdRow = queryOne("SELECT value FROM system_settings WHERE key = 'approvalCostThresholdInr'");
    const threshold = thresholdRow ? Number(thresholdRow.value) : 25000;
    const estBudget = Number(wo.estimatedBudget || 0);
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
        due_date, resolved_at, approval_status, complaint_id, progress_logs_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      wo.complaintId || null,
      JSON.stringify([initialLog])
    ]);

    if (wo.assetId) {
      execute('UPDATE assets SET linked_work_order_id = ? WHERE id = ?', [id, wo.assetId]);
    }

    const created = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
    broadcast('workorder.created', { workOrder: created });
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

    if (newStatus === 'resolved') {
      const cascade = runTransaction(() =>
        resolveWorkOrderCascade(id, { note, actualSpent, user: req.user })
      );
      broadcast('workorder.updated', cascade);
      return res.json({ success: true, ...cascade });
    }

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
      SET status = ?, actual_cost = ?, progress_logs_json = ?
      WHERE id = ?
    `, [newStatus, newActualCost, JSON.stringify(logs), id]);

    const updated = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
    broadcast('workorder.updated', { workOrder: updated });
    res.json({ success: true, workOrder: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST bulk updates (Bulk Assign, Bulk Priority, Bulk Due Date, Bulk Status)
router.post('/bulk', (req, res) => {
  try {
    const { ids, action, value } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'ids array is required' });
    }

    const updatedWorkOrders = [];
    const updatedAssets = [];
    const updatedComplaints = [];

    runTransaction(() => {
      for (const id of ids) {
        if (action === 'assign_contractor') {
          execute('UPDATE work_orders SET assigned_contractor = ? WHERE id = ?', [String(value), id]);
          const w = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
          if (w) updatedWorkOrders.push(w);
        } else if (action === 'set_priority') {
          execute('UPDATE work_orders SET priority = ? WHERE id = ?', [String(value), id]);
          const w = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
          if (w) updatedWorkOrders.push(w);
        } else if (action === 'update_due_date') {
          execute('UPDATE work_orders SET due_date = ? WHERE id = ?', [String(value), id]);
          const w = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
          if (w) updatedWorkOrders.push(w);
        } else if (action === 'set_status') {
          if (String(value) === 'resolved') {
            const cascade = resolveWorkOrderCascade(id, {
              note: 'Bulk resolved by municipal operator.',
              user: req.user
            });
            if (cascade) {
              if (cascade.workOrder) updatedWorkOrders.push(cascade.workOrder);
              if (cascade.asset) updatedAssets.push(cascade.asset);
              if (cascade.complaints) updatedComplaints.push(...cascade.complaints);
            }
          } else {
            execute('UPDATE work_orders SET status = ? WHERE id = ?', [String(value), id]);
            const w = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
            if (w) updatedWorkOrders.push(w);
          }
        }
      }
    });

    broadcast('workorder.updated', {
      workOrders: updatedWorkOrders,
      assets: updatedAssets,
      complaints: updatedComplaints
    });

    res.json({ success: true, count: ids.length, action, value, workOrders: updatedWorkOrders });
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

    const updated = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
    broadcast('workorder.updated', { workOrder: updated });
    res.json({ success: true, id, approvalStatus: 'APPROVED', workOrder: updated });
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

    const updated = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
    broadcast('workorder.updated', { workOrder: updated });
    res.json({ success: true, id, approvalStatus: 'REJECTED', workOrder: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
