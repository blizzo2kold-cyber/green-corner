// GET, POST /api/addresses and PUT /api/addresses/:id  (FR-05)
const router = require('express').Router();
const db = require('../db');
const { requireCustomer } = require('../auth');

router.use(requireCustomer);

function readAddress(body) {
  const a = {
    street: String(body.street || '').trim(),
    city: String(body.city || '').trim(),
    state: String(body.state || '').trim().toUpperCase(),
    zip: String(body.zipCode || body.zip || '').trim(),
    isDefault: Boolean(body.isDefault)
  };
  if (!a.street || !a.city) return { error: 'Street and city are required.' };
  if (!/^[A-Z]{2}$/.test(a.state)) return { error: 'State must be a 2-letter code, like OH.' };
  if (!/^\d{5}(-\d{4})?$/.test(a.zip)) return { error: 'ZIP code must look like 45402.' };
  return a;
}

router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT address_id AS id, street, city, state, zip_code AS zipCode, is_default AS isDefault
     FROM ADDRESS WHERE customer_id = ? ORDER BY is_default DESC, address_id`,
    [req.user.id]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const a = readAddress(req.body);
  if (a.error) return res.status(400).json({ error: a.error });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM ADDRESS WHERE customer_id = ?', [req.user.id]);
    const makeDefault = a.isDefault || n === 0; // the first address is the default
    if (makeDefault) await conn.query('UPDATE ADDRESS SET is_default = FALSE WHERE customer_id = ?', [req.user.id]);
    const [r] = await conn.query(
      'INSERT INTO ADDRESS (customer_id, street, city, state, zip_code, is_default) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, a.street, a.city, a.state, a.zip, makeDefault]
    );
    await conn.commit();
    res.status(201).json({ id: r.insertId });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
});

router.put('/:id', async (req, res) => {
  const a = readAddress(req.body);
  if (a.error) return res.status(400).json({ error: a.error });
  const id = Number(req.params.id);
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    if (a.isDefault) await conn.query('UPDATE ADDRESS SET is_default = FALSE WHERE customer_id = ?', [req.user.id]);
    const [r] = await conn.query(
      `UPDATE ADDRESS SET street = ?, city = ?, state = ?, zip_code = ?, is_default = (is_default OR ?)
       WHERE address_id = ? AND customer_id = ?`,
      [a.street, a.city, a.state, a.zip, a.isDefault, id, req.user.id]
    );
    if (!r.affectedRows) {
      await conn.rollback();
      return res.status(404).json({ error: 'Address not found.' });
    }
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
});

module.exports = router;
