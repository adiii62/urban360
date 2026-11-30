import { Router } from 'express';
import { createToken, ROLES } from '../auth.js';
import { queryOne, queryAll } from '../db.js';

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

export default router;
