import assert from 'assert';
import { initDB, queryOne, resetDatabase } from './db.js';
import { nextTicketSequence, createLinkedWorkOrder, resolveWorkOrderCascade } from './services/workOrders.js';
import { executeNoSave, runTransaction } from './db.js';

async function verify() {
  await initDB();
  console.log('1. Testing citizens table...');
  const citizen = queryOne('SELECT * FROM citizens WHERE phone = ?', ['9876543210']);
  assert(citizen, 'Demo citizen 9876543210 should exist');

  console.log('2. Testing Ward 5 existence...');
  const ward5 = queryOne('SELECT * FROM wards WHERE id = 5');
  assert(ward5, 'Ward 5 should exist');

  console.log('3. Testing complaint creation & 350m auto-link...');
  const seq = nextTicketSequence();
  assert(seq.ticketNumber.startsWith('RMC-GRV-'), 'Ticket number must follow RMC-GRV- format');

  const asset = queryOne("SELECT * FROM assets WHERE category = 'drain' LIMIT 1");
  assert(asset, 'At least one drain asset should exist');

  const nowIso = new Date().toISOString();
  const slaIso = new Date(Date.now() + 24 * 3600000).toISOString();

  const wo = runTransaction(() => {
    executeNoSave(`
      INSERT INTO complaints (
        id, ticket_number, title, description, category, ward_id, ward_name,
        asset_id, citizen_id, citizen_name, phone, lat, lng, urgency, status,
        submitted_at, upvotes, sla_deadline
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      seq.id, seq.ticketNumber, 'Verify Drain Blockage', 'Automated DB verification',
      'drain', asset.ward_id, asset.ward_name, asset.id, citizen.id,
      citizen.full_name, citizen.phone, asset.lat, asset.lng, 'high', 'Submitted',
      nowIso, 1, slaIso
    ]);

    const cRow = queryOne('SELECT * FROM complaints WHERE id = ?', [seq.id]);
    return createLinkedWorkOrder({ complaintRow: cRow, assetRow: asset, user: { fullName: 'Verifier', role: 'ADMIN_COMMISSIONER' } });
  });

  assert(wo && wo.complaintId === seq.id, 'Work order must link to complaintId');

  console.log('4. Testing work order resolution cascade...');
  const cascade = runTransaction(() => resolveWorkOrderCascade(wo.id, { note: 'Verified resolved' }));
  assert(cascade && cascade.workOrder.status === 'resolved', 'Work order should be resolved');

  const resolvedComplaint = queryOne('SELECT * FROM complaints WHERE id = ?', [seq.id]);
  assert(resolvedComplaint.status === 'Resolved', 'Linked complaint must cascade to Resolved');

  console.log('5. Cleaning up via resetDatabase()...');
  resetDatabase();
  console.log('✓ All complaints DB & cascade checks passed!');
}

verify().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
