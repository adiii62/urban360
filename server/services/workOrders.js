import {
  queryAll,
  queryOne,
  executeNoSave,
  mapAssetRow,
  mapComplaintRow,
  mapWorkOrderRow
} from '../db.js';

export function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dPhi = ((lat2 - lat1) * Math.PI) / 180;
  const dLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function nextWorkOrderSequence() {
  const rows = queryAll('SELECT work_order_number FROM work_orders');
  let maxNum = 40;
  for (const r of rows) {
    const m = String(r.work_order_number || '').match(/(\d+)$/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum && n < 999999) maxNum = n;
    }
  }
  const next = maxNum + 1;
  return {
    id: `WO-${Date.now().toString(36).toUpperCase()}-${next}`,
    workOrderNumber: `RMC-WO-${String(next).padStart(3, '0')}`
  };
}

export function nextTicketSequence() {
  const rows = queryAll('SELECT ticket_number FROM complaints');
  let maxNum = 8850;
  for (const r of rows) {
    const m = String(r.ticket_number || '').match(/(\d+)$/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum && n < 999999) maxNum = n;
    }
  }
  const next = maxNum + 1;
  return {
    id: `CMP-${Date.now().toString(36).toUpperCase()}-${next}`,
    ticketNumber: `RMC-GRV-${next}`
  };
}

function getDefaultCategoryBudget(category) {
  switch (category) {
    case 'road': return 45000;
    case 'drain': return 35000;
    case 'streetlight': return 15000;
    case 'park': return 22000;
    default: return 25000;
  }
}

export function createLinkedWorkOrder({ complaintRow, assetRow, user }) {
  const { id, workOrderNumber } = nextWorkOrderSequence();
  const now = new Date();

  const thresholdRow = queryOne("SELECT value FROM system_settings WHERE key = 'approvalCostThresholdInr'");
  const threshold = thresholdRow ? Number(thresholdRow.value) : 25000;

  const estBudget =
    assetRow.estimated_repair_cost && Number(assetRow.estimated_repair_cost) > 0
      ? Number(assetRow.estimated_repair_cost)
      : getDefaultCategoryBudget(complaintRow.category);

  const approvalStatus = estBudget > threshold ? 'PENDING_APPROVAL' : 'APPROVED';
  const priority = complaintRow.urgency === 'high' ? 'high' : complaintRow.urgency === 'low' ? 'low' : 'medium';

  const initialLog = {
    timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    status: 'assigned',
    note: `Auto-created from ticket ${complaintRow.ticket_number}`,
    updatedBy: user?.fullName || 'Urban360 Auto-Dispatch',
    role: user?.role || 'System'
  };

  executeNoSave(`
    INSERT INTO work_orders (
      id, work_order_number, title, description, asset_id, asset_name,
      category, ward_id, ward_name, status, priority, estimated_budget,
      actual_cost, assigned_contractor, engineer_in_charge, created_at,
      due_date, resolved_at, approval_status, complaint_id, progress_logs_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    id,
    workOrderNumber,
    `${complaintRow.title} (${assetRow.asset_code || assetRow.id})`,
    complaintRow.description || '',
    assetRow.id,
    assetRow.name,
    complaintRow.category,
    complaintRow.ward_id,
    complaintRow.ward_name,
    'assigned',
    priority,
    estBudget,
    null,
    'Raigarh ULB Rapid Response Maintenance Gang',
    'Er. Rakesh Verma (Ward Field Engineer)',
    now.toISOString(),
    complaintRow.sla_deadline,
    null,
    approvalStatus,
    complaintRow.id,
    JSON.stringify([initialLog])
  ]);

  executeNoSave('UPDATE assets SET linked_work_order_id = ? WHERE id = ?', [id, assetRow.id]);
  executeNoSave("UPDATE complaints SET status = 'Work Order Created' WHERE id = ?", [complaintRow.id]);

  return mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
}

export function resolveWorkOrderCascade(id, { note, actualSpent, user } = {}) {
  const existing = queryOne('SELECT * FROM work_orders WHERE id = ?', [id]);
  if (!existing) return null;

  const nowIso = new Date().toISOString();
  const resolvedAt = existing.resolved_at || nowIso;
  const newActualCost = actualSpent !== undefined ? Number(actualSpent) : existing.actual_cost;

  const logs = JSON.parse(existing.progress_logs_json || '[]');
  logs.push({
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    status: 'resolved',
    note: note || 'Work order resolved and verified.',
    updatedBy: user?.fullName || 'Field Engineer',
    role: user?.role || 'Field Engineer'
  });

  executeNoSave(`
    UPDATE work_orders
    SET status = 'resolved', resolved_at = ?, actual_cost = ?, progress_logs_json = ?
    WHERE id = ?
  `, [resolvedAt, newActualCost, JSON.stringify(logs), id]);

  let updatedAsset = null;
  if (existing.asset_id) {
    const today = nowIso.slice(0, 10);
    executeNoSave(`
      UPDATE assets
      SET condition = 'good', is_high_priority_gap = 0,
          provenance = 'FIELD_VERIFIED', verified_by = ?, verified_date = ?
      WHERE id = ?
    `, [user?.fullName || 'Verified by Field Engineer', today, existing.asset_id]);
    updatedAsset = mapAssetRow(queryOne('SELECT * FROM assets WHERE id = ?', [existing.asset_id]));
  }

  // Resolve linked complaints via BOTH complaint_id and asset_id
  const resolvedComplaints = [];
  if (existing.complaint_id) {
    executeNoSave(`
      UPDATE complaints
      SET status = 'Resolved', resolved_at = ?
      WHERE id = ?
    `, [nowIso, existing.complaint_id]);
  }
  if (existing.asset_id) {
    executeNoSave(`
      UPDATE complaints
      SET status = 'Resolved', resolved_at = ?
      WHERE asset_id = ? AND status != 'Resolved'
    `, [nowIso, existing.asset_id]);
  }

  const complaintRows = queryAll(
    'SELECT * FROM complaints WHERE id = ? OR asset_id = ?',
    [existing.complaint_id || '', existing.asset_id || '']
  );
  for (const c of complaintRows) {
    resolvedComplaints.push(mapComplaintRow(c));
  }

  const updatedWO = mapWorkOrderRow(queryOne('SELECT * FROM work_orders WHERE id = ?', [id]));
  return {
    workOrder: updatedWO,
    asset: updatedAsset,
    complaints: resolvedComplaints
  };
}
