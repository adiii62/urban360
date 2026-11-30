import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'urban360-municipal-raigarh-pilot-secure-key-2026';

export const ROLES = {
  COMMISSIONER: 'ADMIN_COMMISSIONER',
  TOWN_PLANNER: 'TOWN_PLANNER',
  FIELD_ENGINEER: 'FIELD_ENGINEER',
  CITIZEN_DESK: 'CITIZEN_DESK',
  CITIZEN: 'citizen'
};

export function createToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function authMiddleware(req, res, next) {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.urban360_token) {
    token = req.cookies.urban360_token;
  }

  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      req.user = decoded;
      return next();
    }
  }

  // Fallback to default demo user (Commissioner) if no token, for smooth demo experience
  req.user = {
    id: 'usr-comm-01',
    username: 'commissioner',
    fullName: 'Shri Ankit Yadav, IAS',
    role: 'ADMIN_COMMISSIONER',
    title: 'Municipal Commissioner'
  };
  next();
}

export function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized: Authentication required' });
    }

    const userRole = req.user.role;
    // Map legacy lowercase role to uppercase if needed
    const normalizedRole = userRole === 'commissioner' ? 'ADMIN_COMMISSIONER'
      : userRole === 'town_planner' ? 'TOWN_PLANNER'
      : userRole === 'field_engineer' ? 'FIELD_ENGINEER'
      : userRole === 'citizen_helpdesk' ? 'CITIZEN_DESK'
      : userRole;

    const isAllowed = allowedRoles.includes(userRole) || allowedRoles.includes(normalizedRole);

    if (!isAllowed) {
      return res.status(403).json({
        error: `Forbidden: Action requires one of roles [${allowedRoles.join(', ')}]. Current role: ${userRole}`
      });
    }

    next();
  };
}
