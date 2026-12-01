import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import initSqlJs from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, '..', 'urban360.sqlite');
const SEED_FILE = path.join(__dirname, 'seedData.json');

let db = null;
let SQL = null;

export async function initDB() {
  if (db) return db;
  SQL = await initSqlJs();

  if (fs.existsSync(DB_FILE)) {
    try {
      const fileBuffer = fs.readFileSync(DB_FILE);
      db = new SQL.Database(fileBuffer);
      // Run safe schema migrations
      createSchema(db);
      const woCols = queryAll("PRAGMA table_info(work_orders)").map(c => c.name);
      if (!woCols.includes('complaint_id')) {
        db.run('ALTER TABLE work_orders ADD COLUMN complaint_id TEXT');
        saveDB();
      }
      const compCols = queryAll("PRAGMA table_info(complaints)").map(c => c.name);
      if (!compCols.includes('work_order_id')) {
        db.run('ALTER TABLE complaints ADD COLUMN work_order_id TEXT');
        saveDB();
      }
      if (!compCols.includes('issue_chip')) {
        db.run('ALTER TABLE complaints ADD COLUMN issue_chip TEXT');
        saveDB();
      }
      if (!compCols.includes('updated_at')) {
        db.run('ALTER TABLE complaints ADD COLUMN updated_at TEXT');
        saveDB();
      }
      if (!compCols.includes('resolution_notes')) {
        db.run('ALTER TABLE complaints ADD COLUMN resolution_notes TEXT');
        saveDB();
      }
      // Ensure Ward 5 exists for FK integrity
      const ward5 = queryOne('SELECT id FROM wards WHERE id = 5');
      if (!ward5) {
        db.run(
          `INSERT INTO wards (id, name, code, councillor, population, area_sq_km, population_density, health_score, color, boundary_json, baseline_resolution_days, monthly_budget_inr)
           VALUES (5, 'Ward 5: Ganj Mandi & Railway Station Colony', 'RMC-W05', 'Shri Santosh Dewangan', 19450, 1.65, 11780, 72, '#8B5CF6', '[[21.898,83.402],[21.905,83.405],[21.903,83.415],[21.894,83.412],[21.898,83.402]]', 13.0, 2400000)`
        );
        saveDB();
      }
      // Seed demo citizens if empty
      const citizenCount = queryOne('SELECT COUNT(*) as cnt FROM citizens');
      if (citizenCount && citizenCount.cnt === 0) {
        const nowIso = new Date().toISOString();
        const demoCitizens = [
          ['cit-9876543210', 'Rajesh Sharma', '9876543210', 'demo-hash-123', 1, 'Subhash Chowk, Ward 1', 1, nowIso],
          ['cit-9827144521', 'Vikas Dewangan', '9827144521', 'demo-hash-123', 2, 'Sanjay Complex, Ward 2', 1, nowIso],
          ['cit-9425288109', 'Priya Sahu', '9425288109', 'demo-hash-123', 3, 'Chakradhar Nagar, Ward 3', 1, nowIso]
        ];
        for (const c of demoCitizens) {
          db.run(
            'INSERT OR IGNORE INTO citizens (id, full_name, phone, password_hash, ward_id, address, is_phone_verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            c
          );
        }
        saveDB();
      }
      console.log('[SQLite] Loaded existing database from urban360.sqlite');
      return db;
    } catch (e) {
      console.error('[SQLite] Error reading existing file, recreating...', e);
    }
  }

  // Create fresh DB and initialize schema + seed
  db = new SQL.Database();
  createSchema(db);
  seedInitialData(db);
  saveDB();
  console.log('[SQLite] Created new database and seeded Raigarh pilot data');
  return db;
}

export function saveDB() {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_FILE, buffer);
  } catch (err) {
    console.error('[SQLite] Error saving database to disk:', err);
  }
}

function createSchema(database) {
  database.run(`
    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS wards (
      id INTEGER PRIMARY KEY,
      name TEXT,
      code TEXT,
      councillor TEXT,
      population INTEGER,
      area_sq_km REAL,
      population_density INTEGER,
      health_score INTEGER,
      color TEXT,
      boundary_json TEXT,
      baseline_resolution_days REAL,
      monthly_budget_inr REAL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT,
      default_sla_hours INTEGER,
      approval_cost_threshold REAL,
      icon TEXT
    );

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      asset_code TEXT,
      name TEXT,
      category TEXT,
      ward_id INTEGER,
      ward_name TEXT,
      lat REAL,
      lng REAL,
      land_use_zone TEXT,
      condition TEXT,
      last_survey_date TEXT,
      inspector_name TEXT,
      estimated_repair_cost REAL,
      specifications_json TEXT,
      is_high_priority_gap INTEGER,
      priority_score INTEGER,
      priority_reason TEXT,
      linked_work_order_id TEXT,
      citizen_complaint_count INTEGER,
      photo_url TEXT,
      notes TEXT,
      provenance TEXT,
      verified_by TEXT,
      verified_date TEXT,
      import_batch_id TEXT
    );

    CREATE TABLE IF NOT EXISTS citizens (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password_hash TEXT,
      ward_id INTEGER REFERENCES wards(id),
      address TEXT,
      is_phone_verified INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      ticket_number TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      issue_chip TEXT,
      category TEXT NOT NULL,
      ward_id INTEGER NOT NULL REFERENCES wards(id),
      ward_name TEXT NOT NULL,
      asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
      work_order_id TEXT REFERENCES work_orders(id) ON DELETE SET NULL,
      citizen_id TEXT REFERENCES citizens(id) ON DELETE SET NULL,
      citizen_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      urgency TEXT NOT NULL DEFAULT 'medium',
      status TEXT NOT NULL DEFAULT 'Submitted',
      submitted_at TEXT NOT NULL,
      updated_at TEXT,
      upvotes INTEGER NOT NULL DEFAULT 1,
      photo_url TEXT,
      sla_deadline TEXT NOT NULL,
      resolved_at TEXT,
      resolution_notes TEXT
    );

    CREATE TABLE IF NOT EXISTS complaint_status_history (
      id TEXT PRIMARY KEY,
      complaint_id TEXT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
      from_status TEXT,
      to_status TEXT NOT NULL,
      note TEXT,
      changed_by TEXT NOT NULL,
      changed_by_role TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS complaint_upvotes (
      complaint_id TEXT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
      voter_key TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (complaint_id, voter_key)
    );

    CREATE INDEX IF NOT EXISTS idx_complaints_ward ON complaints(ward_id);
    CREATE INDEX IF NOT EXISTS idx_complaints_asset ON complaints(asset_id);
    CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
    CREATE INDEX IF NOT EXISTS idx_complaints_citizen ON complaints(citizen_id);
    CREATE INDEX IF NOT EXISTS idx_complaints_ticket ON complaints(ticket_number);

    CREATE TABLE IF NOT EXISTS work_orders (
      id TEXT PRIMARY KEY,
      work_order_number TEXT,
      title TEXT,
      description TEXT,
      asset_id TEXT,
      asset_name TEXT,
      category TEXT,
      ward_id INTEGER,
      ward_name TEXT,
      status TEXT,
      priority TEXT,
      estimated_budget REAL,
      actual_cost REAL,
      assigned_contractor TEXT,
      engineer_in_charge TEXT,
      created_at TEXT,
      due_date TEXT,
      resolved_at TEXT,
      approval_status TEXT,
      complaint_id TEXT,
      progress_logs_json TEXT
    );

    CREATE TABLE IF NOT EXISTS import_batches (
      id TEXT PRIMARY KEY,
      file_name TEXT,
      uploaded_by TEXT,
      timestamp TEXT,
      record_count INTEGER,
      status TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE,
      full_name TEXT,
      role TEXT,
      title TEXT,
      ward_id INTEGER
    );

    CREATE TABLE IF NOT EXISTS societies (
      id TEXT PRIMARY KEY,
      name TEXT,
      short_name TEXT,
      registration_no TEXT,
      ward_id INTEGER,
      ward_name TEXT,
      lat REAL,
      lng REAL,
      boundary_json TEXT,
      total_plots INTEGER,
      total_flats INTEGER,
      estimated_residents INTEGER,
      established_year INTEGER,
      rwa_president TEXT,
      rwa_contact_phone TEXT,
      infrastructure_health_score INTEGER,
      color TEXT,
      description TEXT,
      google_maps_place_query TEXT,
      gates_json TEXT,
      internal_assets_json TEXT
    );
  `);
}

function seedInitialData(database) {
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));

  // 1. Settings
  const insertSetting = database.prepare('INSERT OR REPLACE INTO system_settings VALUES (?, ?)');
  for (const [k, v] of Object.entries(seed.settings)) {
    insertSetting.run([k, typeof v === 'object' ? JSON.stringify(v) : String(v)]);
  }
  insertSetting.free();

  // 2. Wards
  const insertWard = database.prepare(`
    INSERT OR REPLACE INTO wards VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const w of seed.wards) {
    insertWard.run([
      w.id,
      w.name,
      w.code,
      w.councillor,
      w.population,
      w.areaSqKm,
      w.populationDensity,
      w.healthScore,
      w.color,
      JSON.stringify(w.boundary),
      w.baselineAvgResolutionDays,
      w.monthlyBudgetInr
    ]);
  }
  insertWard.free();

  // 3. Categories
  const insertCat = database.prepare(`
    INSERT OR REPLACE INTO categories VALUES (?, ?, ?, ?, ?)
  `);
  for (const c of seed.categories) {
    insertCat.run([c.id, c.name, c.defaultSlaHours, c.approvalCostThreshold, c.icon]);
  }
  insertCat.free();

  // 4. Assets
  const insertAsset = database.prepare(`
    INSERT OR REPLACE INTO assets VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of seed.assets) {
    insertAsset.run([
      a.id,
      a.assetCode || `AST-${a.id}`,
      a.name,
      a.category,
      a.wardId,
      a.wardName,
      a.coordinates[0],
      a.coordinates[1],
      a.landUseZone,
      a.condition,
      a.lastSurveyDate,
      a.inspectorName,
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
      a.verifiedBy || null,
      a.verifiedDate || null,
      a.importBatchId || 'BATCH-SEED-2026'
    ]);
  }
  insertAsset.free();

  // 5. Complaints
  const insertComplaint = database.prepare(`
    INSERT OR REPLACE INTO complaints (
      id, ticket_number, title, description, category, ward_id, ward_name,
      asset_id, citizen_name, phone, lat, lng, urgency, status,
      submitted_at, upvotes, photo_url, citizen_id, sla_deadline, resolved_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const c of seed.complaints) {
    insertComplaint.run([
      c.id,
      c.ticketNumber,
      c.title,
      c.description,
      c.category,
      c.wardId,
      c.wardName,
      c.assetId || null,
      c.citizenName,
      c.phone,
      c.coordinates[0],
      c.coordinates[1],
      c.urgency,
      c.status,
      c.submittedAt,
      c.upvotes || 0,
      c.photoUrl || null,
      c.citizenId || null,
      c.slaDeadline || null,
      c.resolvedAt || null
    ]);
  }
  insertComplaint.free();

  // 6. Work Orders
  const insertWO = database.prepare(`
    INSERT OR REPLACE INTO work_orders (
      id, work_order_number, title, description, asset_id, asset_name,
      category, ward_id, ward_name, status, priority, estimated_budget,
      actual_cost, assigned_contractor, engineer_in_charge, created_at,
      due_date, resolved_at, approval_status, progress_logs_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const wo of seed.workOrders) {
    insertWO.run([
      wo.id,
      wo.workOrderNumber,
      wo.title,
      wo.description,
      wo.assetId,
      wo.assetName,
      wo.category,
      wo.wardId,
      wo.wardName,
      wo.status,
      wo.priority,
      wo.estimatedBudget || 0,
      wo.actualCost || null,
      wo.assignedContractor || '',
      wo.engineerInCharge || '',
      wo.createdAt,
      wo.dueDate,
      wo.resolvedAt || null,
      wo.approvalStatus || 'APPROVED',
      JSON.stringify(wo.progressLogs || [])
    ]);
  }
  insertWO.free();

  // 7. Import Batches
  const insertBatch = database.prepare(`
    INSERT OR REPLACE INTO import_batches VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const b of seed.importBatches) {
    insertBatch.run([b.id, b.fileName, b.uploadedBy, b.timestamp, b.recordCount, b.status, b.notes || '']);
  }
  insertBatch.free();

  // 8. Users
  const insertUser = database.prepare(`
    INSERT OR REPLACE INTO users VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const u of seed.users) {
    insertUser.run([u.id, u.username, u.fullName, u.role, u.title, u.wardId || null]);
  }
  insertUser.free();

  // 9. Societies
  const insertSoc = database.prepare(`
    INSERT OR REPLACE INTO societies VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of seed.societies) {
    insertSoc.run([
      s.id,
      s.name,
      s.shortName,
      s.registrationNo,
      s.wardId,
      s.wardName,
      s.coordinates[0],
      s.coordinates[1],
      JSON.stringify(s.boundary),
      s.totalPlots,
      s.totalFlats,
      s.estimatedResidents,
      s.establishedYear,
      s.rwaPresident,
      s.rwaContactPhone,
      s.infrastructureHealthScore,
      s.color,
      s.description,
      s.googleMapsPlaceQuery || '',
      JSON.stringify(s.gates || []),
      JSON.stringify(s.internalAssets || [])
    ]);
  }
  insertSoc.free();
}

export function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function executeNoSave(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
}

export function execute(sql, params = []) {
  executeNoSave(sql, params);
  saveDB();
}

export function runTransaction(fn) {
  db.run('BEGIN TRANSACTION');
  try {
    const result = fn();
    db.run('COMMIT');
    saveDB();
    return result;
  } catch (err) {
    try {
      db.run('ROLLBACK');
    } catch {
      // ignore rollback error
    }
    throw err;
  }
}

export function mapAssetRow(a) {
  if (!a) return null;
  return {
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
  };
}

export function mapComplaintRow(c) {
  if (!c) return null;
  return {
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
  };
}

export function mapWorkOrderRow(w) {
  if (!w) return null;
  return {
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
    complaintId: w.complaint_id || undefined,
    progressLogs: JSON.parse(w.progress_logs_json || '[]')
  };
}

export function resetDatabase() {
  createSchema(db);
  // Truncate all tables
  const tables = ['system_settings', 'wards', 'categories', 'assets', 'complaints', 'work_orders', 'import_batches', 'users', 'societies'];
  for (const t of tables) {
    db.run(`DELETE FROM ${t}`);
  }
  seedInitialData(db);
  saveDB();
  console.log('[SQLite] Truncated and re-seeded demo database from scratch');
}

export function getSnapshot() {
  const settingsRows = queryAll('SELECT * FROM system_settings');
  const settings = {};
  for (const r of settingsRows) {
    try {
      settings[r.key] = JSON.parse(r.value);
    } catch {
      settings[r.key] = r.value;
    }
  }

  const wards = queryAll('SELECT * FROM wards ORDER BY id ASC').map(w => ({
    id: w.id,
    name: w.name,
    code: w.code,
    councillor: w.councillor,
    population: w.population,
    areaSqKm: w.area_sq_km,
    populationDensity: w.population_density,
    healthScore: w.health_score,
    color: w.color,
    boundary: JSON.parse(w.boundary_json || '[]'),
    baselineAvgResolutionDays: w.baseline_resolution_days || 15,
    monthlyBudgetInr: w.monthly_budget_inr || 3500000
  }));

  const categories = queryAll('SELECT * FROM categories ORDER BY id ASC').map(c => ({
    id: c.id,
    name: c.name,
    defaultSlaHours: c.default_sla_hours,
    approvalCostThreshold: c.approval_cost_threshold,
    icon: c.icon
  }));

  const assets = queryAll('SELECT * FROM assets ORDER BY id ASC').map(a => ({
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

  const complaints = queryAll('SELECT * FROM complaints ORDER BY submitted_at DESC').map(c => ({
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

  const workOrders = queryAll('SELECT * FROM work_orders ORDER BY created_at DESC').map(w => ({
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
    complaintId: w.complaint_id || undefined,
    progressLogs: JSON.parse(w.progress_logs_json || '[]')
  }));

  const importBatches = queryAll('SELECT * FROM import_batches ORDER BY timestamp DESC').map(b => ({
    id: b.id,
    fileName: b.file_name,
    uploadedBy: b.uploaded_by,
    timestamp: b.timestamp,
    recordCount: b.record_count,
    status: b.status,
    notes: b.notes
  }));

  const users = queryAll('SELECT * FROM users ORDER BY id ASC').map(u => ({
    id: u.id,
    username: u.username,
    fullName: u.full_name,
    role: u.role,
    title: u.title,
    wardId: u.ward_id
  }));

  const societies = queryAll('SELECT * FROM societies ORDER BY id ASC').map(s => ({
    id: s.id,
    name: s.name,
    shortName: s.short_name,
    registrationNo: s.registration_no,
    wardId: s.ward_id,
    wardName: s.ward_name,
    coordinates: [s.lat, s.lng],
    boundary: JSON.parse(s.boundary_json || '[]'),
    totalPlots: s.total_plots,
    totalFlats: s.total_flats,
    estimatedResidents: s.estimated_residents,
    establishedYear: s.established_year,
    rwaPresident: s.rwa_president,
    rwaContactPhone: s.rwa_contact_phone,
    infrastructureHealthScore: s.infrastructure_health_score,
    color: s.color,
    description: s.description,
    googleMapsPlaceQuery: s.google_maps_place_query,
    gates: JSON.parse(s.gates_json || '[]'),
    internalAssets: JSON.parse(s.internal_assets_json || '[]')
  }));

  return {
    settings,
    wards,
    categories,
    assets,
    complaints,
    workOrders,
    importBatches,
    users,
    societies
  };
}
