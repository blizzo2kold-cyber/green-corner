// Login tokens (JWT) and the middleware that protects routes.
// The token carries the user's id and role ("customer" or "admin").
// Admin routes check the role on the server (FR-26, NFR-01).
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';

function signToken(id, role) {
  return jwt.sign({ id, role }, SECRET, { expiresIn: '8h' });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return null;
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

function requireRole(role) {
  return (req, res, next) => {
    const user = readToken(req);
    if (!user) return res.status(401).json({ error: 'Please log in first.' });
    if (user.role !== role) return res.status(403).json({ error: 'You do not have access to this page.' });
    req.user = user;
    next();
  };
}

module.exports = {
  signToken,
  requireCustomer: requireRole('customer'),
  requireAdmin: requireRole('admin')
};
