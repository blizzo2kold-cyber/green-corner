// Admin API. Every route except /login checks the token's role (FR-26).
// POST   /api/admin/login                  (FR-26)
// GET    /api/admin/stats                  dashboard numbers
// GET    /api/admin/products               all products, including inactive
// POST   /api/admin/products               (FR-27)
// PUT    /api/admin/products/:id           (FR-28)
// DELETE /api/admin/products/:id           (FR-29)
// PATCH  /api/admin/products/:id/stock     (FR-30)
// GET    /api/admin/orders?status=         (FR-31)
// PATCH  /api/admin/orders/:id/status      (FR-32)
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { signToken, requireAdmin } = require('../auth');

router.post('/login', async (req, res) => {
  const login = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const [[admin]] = await db.query(
    'SELECT admin_id, username, password_hash FROM ADMIN WHERE username = ? OR email = ?', [login, login]);
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    return res.status(401).json({ error: 'Username or password is incorrect.' });
  }
  res.json({ token: signToken(admin.admin_id, 'admin'), user: { id: admin.admin_id, username: admin.username, role: 'admin' } });
});

router.use(requireAdmin); // everything below needs an admin token

router.get('/stats', async (req, res) => {
  const [[s]] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM PRODUCT WHERE is_active = TRUE) AS activeProducts,
      (SELECT COUNT(*) FROM PRODUCT WHERE is_active = TRUE AND stock_qty = 0) AS outOfStock,
      (SELECT COUNT(*) FROM ORDERS WHERE status = 'Pending') AS pendingOrders,
      (SELECT COUNT(*) FROM CUSTOMER) AS customers,
      (SELECT COALESCE(SUM(oi.quantity * oi.unit_price), 0)
         FROM ORDER_ITEM oi JOIN ORDERS o ON o.order_id = oi.order_id
         WHERE o.status <> 'Cancelled') AS revenue`);
  res.json(s);
});

// ---------- Products ----------
const CARE = ['Easy', 'Medium', 'Hard'];
const SUN = ['Low', 'Medium', 'Bright Indirect', 'Full Sun'];

function readProduct(body) {
  const p = {
    categoryId: Number(body.categoryId),
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim() || null,
    price: Number(body.price),
    stock: Number(body.stock),
    image: String(body.image || '').trim() || null,
    care: body.careLevel ? { level: body.careLevel, sun: body.sunlight, water: String(body.watering || '').trim() || null, pet: Boolean(body.petFriendly) } : null
  };
  if (!p.name) return { error: 'Name is required.' };
  if (!(p.price > 0)) return { error: 'Price must be greater than 0.' };
  if (!Number.isInteger(p.stock) || p.stock < 0) return { error: 'Stock must be a whole number, 0 or more.' };
  if (p.care && (!CARE.includes(p.care.level) || !SUN.includes(p.care.sun))) return { error: 'Choose a care level and sunlight need.' };
  return p;
}

async function saveCare(conn, productId, care) {
  if (care) {
    await conn.query(
      `INSERT INTO PLANT_CARE (product_id, care_level, sunlight, watering, pet_friendly) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE care_level = VALUES(care_level), sunlight = VALUES(sunlight),
         watering = VALUES(watering), pet_friendly = VALUES(pet_friendly)`,
      [productId, care.level, care.sun, care.water, care.pet]);
  } else {
    await conn.query('DELETE FROM PLANT_CARE WHERE product_id = ?', [productId]);
  }
}

router.get('/products', async (req, res) => {
  const [rows] = await db.query(`
    SELECT p.product_id AS id, p.name, p.description, p.price, p.stock_qty AS stock, p.image_url AS image,
           p.is_active AS isActive, c.category_id AS categoryId, c.name AS category,
           pc.care_level AS careLevel, pc.sunlight, pc.watering, pc.pet_friendly AS petFriendly
    FROM PRODUCT p
    JOIN CATEGORY c ON c.category_id = p.category_id
    LEFT JOIN PLANT_CARE pc ON pc.product_id = p.product_id
    ORDER BY p.is_active DESC, p.stock_qty = 0 DESC, p.name`);
  res.json(rows);
});

router.post('/products', async (req, res) => {
  const p = readProduct(req.body);
  if (p.error) return res.status(400).json({ error: p.error });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.query(
      'INSERT INTO PRODUCT (category_id, name, description, price, stock_qty, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [p.categoryId, p.name, p.description, p.price, p.stock, p.image]);
    await saveCare(conn, r.insertId, p.care);
    await conn.commit();
    res.status(201).json({ id: r.insertId });
  } catch (e) {
    await conn.rollback();
    if (e.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Choose a valid category.' });
    throw e;
  } finally {
    conn.release();
  }
});

router.put('/products/:id', async (req, res) => {
  const p = readProduct(req.body);
  if (p.error) return res.status(400).json({ error: p.error });
  const id = Number(req.params.id);
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.query(
      `UPDATE PRODUCT SET category_id = ?, name = ?, description = ?, price = ?, stock_qty = ?, image_url = ?,
              is_active = COALESCE(?, is_active)
       WHERE product_id = ?`,
      [p.categoryId, p.name, p.description, p.price, p.stock, p.image,
       req.body.isActive === undefined ? null : Boolean(req.body.isActive), id]);
    if (!r.affectedRows) {
      await conn.rollback();
      return res.status(404).json({ error: 'Product not found.' });
    }
    await saveCare(conn, id, p.care);
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    if (e.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Choose a valid category.' });
    throw e;
  } finally {
    conn.release();
  }
});

// Delete, or deactivate if the product appears in past orders (FR-29)
router.delete('/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  const [[used]] = await db.query('SELECT COUNT(*) AS n FROM ORDER_ITEM WHERE product_id = ?', [id]);
  if (used.n > 0) {
    const [r] = await db.query('UPDATE PRODUCT SET is_active = FALSE WHERE product_id = ?', [id]);
    if (!r.affectedRows) return res.status(404).json({ error: 'Product not found.' });
    await db.query('DELETE FROM CART_ITEM WHERE product_id = ?', [id]);
    return res.json({ result: 'deactivated', message: 'This product is in past orders, so it was hidden from the shop instead of deleted.' });
  }
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM CART_ITEM WHERE product_id = ?', [id]);
    const [r] = await conn.query('DELETE FROM PRODUCT WHERE product_id = ?', [id]); // PLANT_CARE cascades
    if (!r.affectedRows) {
      await conn.rollback();
      return res.status(404).json({ error: 'Product not found.' });
    }
    await conn.commit();
    res.json({ result: 'deleted', message: 'Product deleted.' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
});

router.patch('/products/:id/stock', async (req, res) => {
  const stock = Number(req.body.stock);
  if (!Number.isInteger(stock) || stock < 0) return res.status(400).json({ error: 'Stock must be a whole number, 0 or more.' });
  const [r] = await db.query('UPDATE PRODUCT SET stock_qty = ? WHERE product_id = ?', [stock, Number(req.params.id)]);
  if (!r.affectedRows) return res.status(404).json({ error: 'Product not found.' });
  res.json({ ok: true, stock });
});

// ---------- Orders ----------
const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
// Status only moves forward; Cancelled only from Pending (business rule)
const NEXT = { Pending: ['Shipped', 'Cancelled'], Shipped: ['Delivered'], Delivered: [], Cancelled: [] };

router.get('/orders', async (req, res) => {
  const params = [];
  let where = '';
  if (STATUSES.includes(req.query.status)) { where = 'WHERE o.status = ?'; params.push(req.query.status); }
  const [rows] = await db.query(
    `SELECT o.order_id AS id, o.order_date AS orderDate, o.status,
            CONCAT(c.first_name, ' ', c.last_name) AS customer, c.email,
            CONCAT(a.street, ', ', a.city, ', ', a.state, ' ', a.zip_code) AS shipTo,
            pay.method AS paymentMethod, pay.status AS paymentStatus,
            (SELECT SUM(oi.quantity * oi.unit_price) FROM ORDER_ITEM oi WHERE oi.order_id = o.order_id) AS total,
            (SELECT GROUP_CONCAT(CONCAT(oi.quantity, ' × ', p.name) ORDER BY p.name SEPARATOR ', ')
               FROM ORDER_ITEM oi JOIN PRODUCT p ON p.product_id = oi.product_id
               WHERE oi.order_id = o.order_id) AS items
     FROM ORDERS o
     JOIN CUSTOMER c ON c.customer_id = o.customer_id
     JOIN ADDRESS a ON a.address_id = o.address_id
     LEFT JOIN PAYMENT pay ON pay.order_id = o.order_id
     ${where}
     ORDER BY o.order_date DESC`, params);
  res.json(rows);
});

router.patch('/orders/:id/status', async (req, res) => {
  const id = Number(req.params.id);
  const status = req.body.status;
  const note = String(req.body.note || '').trim() || null;
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status.' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[order]] = await conn.query('SELECT status FROM ORDERS WHERE order_id = ? FOR UPDATE', [id]);
    if (!order) {
      await conn.rollback();
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (!NEXT[order.status].includes(status)) {
      await conn.rollback();
      return res.status(409).json({ error: `An order that is ${order.status} cannot be changed to ${status}.` });
    }
    // ORDERS.status and the history log are written in the same transaction
    await conn.query('UPDATE ORDERS SET status = ? WHERE order_id = ?', [status, id]);
    await conn.query(
      'INSERT INTO ORDER_STATUS_HISTORY (order_id, admin_id, status, note) VALUES (?, ?, ?, ?)',
      [id, req.user.id, status, note]);

    if (status === 'Cancelled') {
      // Put the items back in stock and refund any payment already taken
      await conn.query(
        `UPDATE PRODUCT p JOIN ORDER_ITEM oi ON oi.product_id = p.product_id
         SET p.stock_qty = p.stock_qty + oi.quantity WHERE oi.order_id = ?`, [id]);
      await conn.query("UPDATE PAYMENT SET status = 'Refunded' WHERE order_id = ? AND status = 'Paid'", [id]);
    }
    if (status === 'Delivered') {
      // Cash on delivery is collected now
      await conn.query(
        "UPDATE PAYMENT SET status = 'Paid', paid_at = NOW() WHERE order_id = ? AND status = 'Pending'", [id]);
    }
    await conn.commit();
    res.json({ ok: true, status });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
});

module.exports = router;
