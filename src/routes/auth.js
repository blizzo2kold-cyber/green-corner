// POST /api/auth/register  (FR-01, FR-02)
// POST /api/auth/login     (FR-03)
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { signToken } = require('../auth');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  const firstName = String(req.body.firstName || '').trim();
  const lastName = String(req.body.lastName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const phone = String(req.body.phone || '').trim() || null;

  if (!firstName || !lastName) return res.status(400).json({ error: 'First and last name are required.' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

  const [existing] = await db.query('SELECT customer_id FROM CUSTOMER WHERE email = ?', [email]);
  if (existing.length) return res.status(409).json({ error: 'An account with this email already exists.' });

  const hash = await bcrypt.hash(password, 10); // stored only as a bcrypt hash
  const [result] = await db.query(
    'INSERT INTO CUSTOMER (first_name, last_name, email, password_hash, phone) VALUES (?, ?, ?, ?, ?)',
    [firstName, lastName, email, hash, phone]
  );
  res.status(201).json({
    token: signToken(result.insertId, 'customer'),
    user: { id: result.insertId, firstName, lastName, email, role: 'customer' }
  });
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const [rows] = await db.query(
    'SELECT customer_id, first_name, last_name, email, password_hash FROM CUSTOMER WHERE email = ?',
    [email]
  );
  const user = rows[0];
  // One generic message whether the email or the password is wrong (FR-03)
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  res.json({
    token: signToken(user.customer_id, 'customer'),
    user: { id: user.customer_id, firstName: user.first_name, lastName: user.last_name, email: user.email, role: 'customer' }
  });
});

module.exports = router;
