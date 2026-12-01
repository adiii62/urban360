import { Router } from 'express';
import { createToken, ROLES } from '../auth.js';
import { queryOne, queryAll, execute } from '../db.js';

const router = Router();

const ROLE_DISPLAY_MAP = {
  ADMIN_COMMISSIONER: { title: 'Municipal Commissioner', name: 'Shri Ankit Yadav, IAS' },
  TOWN_PLANNER: { title: 'Chief Town Planner', name: 'Ar. Meera Deshmukh' },
  FIELD_ENGINEER: { title: 'Ward Field Engineer', name: 'Er. Rakesh Verma' },
  CITIZEN_DESK: { title: 'Citizen Helpdesk Officer', name: 'Smt. Sunita Sahu' },
  citizen: { title: 'Citizen Portal', name: 'Public Citizen Representative' }
};

router.post('/login', (req, res) => {
  const { username, role } = req.body;

  let targetRole = role || 'ADMIN_COMMISSIONER';
  if (targetRole === 'commissioner') targetRole = 'ADMIN_COMMISSIONER';
  if (targetRole === 'town_planner') targetRole = 'TOWN_PLANNER';
  if (targetRole === 'field_engineer') targetRole = 'FIELD_ENGINEER';
  if (targetRole === 'citizen_helpdesk') targetRole = 'CITIZEN_DESK';

  const display = ROLE_DISPLAY_MAP[targetRole] || ROLE_DISPLAY_MAP.ADMIN_COMMISSIONER;

  const user = {
    id: `usr-${targetRole.toLowerCase()}-01`,
    username: username || targetRole.toLowerCase(),
    fullName: display.name,
    role: targetRole,
    title: display.title
  };

  const token = createToken(user);

  res.cookie('urban360_token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: 'lax'
  });

  res.json({ success: true, token, user });
});

router.post('/demo-switch', (req, res) => {
  const { role } = req.body;
  let targetRole = role || 'ADMIN_COMMISSIONER';
  if (targetRole === 'commissioner') targetRole = 'ADMIN_COMMISSIONER';
  if (targetRole === 'town_planner') targetRole = 'TOWN_PLANNER';
  if (targetRole === 'field_engineer') targetRole = 'FIELD_ENGINEER';
  if (targetRole === 'citizen_helpdesk') targetRole = 'CITIZEN_DESK';

  const display = ROLE_DISPLAY_MAP[targetRole] || ROLE_DISPLAY_MAP.ADMIN_COMMISSIONER;

  const user = {
    id: `usr-${targetRole.toLowerCase()}-01`,
    username: targetRole.toLowerCase(),
    fullName: display.name,
    role: targetRole,
    title: display.title
  };

  const token = createToken(user);

  res.cookie('urban360_token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: 'lax'
  });

  res.json({ success: true, token, user });
});

router.get('/me', (req, res) => {
  res.json({ user: req.user });
});

router.post('/logout', (req, res) => {
  res.clearCookie('urban360_token');
  res.json({ success: true });
});

// Citizen Auth Endpoints backed by citizens table
router.post('/citizen/signup', (req, res) => {
  try {
    const { fullName, phone, password, wardId = 1, address = '' } = req.body || {};
    const cleanedPhone = String(phone || '').replace(/\D/g, '');
    if (!fullName || !/^[6-9]\d{9}$/.test(cleanedPhone)) {
      return res.status(422).json({ error: 'Valid fullName and 10-digit Indian phone number are required.' });
    }
    const existing = queryOne('SELECT * FROM citizens WHERE phone = ?', [cleanedPhone]);
    if (existing) {
      return res.status(409).json({ error: 'Citizen with this phone number already exists.' });
    }
    const id = `cit-${cleanedPhone}`;
    const nowIso = new Date().toISOString();
    execute(
      'INSERT INTO citizens (id, full_name, phone, password_hash, ward_id, address, is_phone_verified, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)',
      [id, fullName.trim(), cleanedPhone, password || 'demo-hash', Number(wardId), address, nowIso]
    );
    const citizen = { id, fullName: fullName.trim(), phone: cleanedPhone, wardId: Number(wardId), address, role: 'citizen' };
    const token = createToken(citizen);
    res.cookie('urban360_token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: 'lax' });
    res.status(201).json({ success: true, token, citizen });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/citizen/signin', (req, res) => {
  try {
    const { phone } = req.body || {};
    const cleanedPhone = String(phone || '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      return res.status(422).json({ error: 'Valid 10-digit Indian phone number is required.' });
    }
    const row = queryOne('SELECT * FROM citizens WHERE phone = ?', [cleanedPhone]);
    if (!row) {
      return res.status(401).json({ error: 'Citizen account not found for this phone number.' });
    }
    const citizen = {
      id: row.id,
      fullName: row.full_name,
      phone: row.phone,
      wardId: row.ward_id,
      address: row.address,
      role: 'citizen'
    };
    const token = createToken(citizen);
    res.cookie('urban360_token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: 'lax' });
    res.json({ success: true, token, citizen });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/citizen/otp-verify', (req, res) => {
  try {
    const { phone, otp } = req.body || {};
    const cleanedPhone = String(phone || '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanedPhone) || String(otp || '').trim() !== '123456') {
      return res.status(401).json({ error: 'Invalid phone number or demo OTP (123456).' });
    }
    let row = queryOne('SELECT * FROM citizens WHERE phone = ?', [cleanedPhone]);
    if (!row) {
      const id = `cit-${cleanedPhone}`;
      const nowIso = new Date().toISOString();
      execute(
        'INSERT INTO citizens (id, full_name, phone, password_hash, ward_id, address, is_phone_verified, created_at) VALUES (?, ?, ?, ?, 1, ?, 1, ?)',
        [id, `Citizen (${cleanedPhone})`, cleanedPhone, 'otp-verified', '', nowIso]
      );
      row = queryOne('SELECT * FROM citizens WHERE id = ?', [id]);
    }
    const citizen = { id: row.id, fullName: row.full_name, phone: row.phone, wardId: row.ward_id, role: 'citizen' };
    const token = createToken(citizen);
    res.cookie('urban360_token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: 'lax' });
    res.json({ success: true, token, citizen });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
