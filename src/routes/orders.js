// POST /api/orders      checkout (FR-19 to FR-23)
// GET  /api/orders      order history (FR-24)
// GET  /api/orders/:id  one order with items and status timeline (FR-25)
const router = require('express').Router();
const db = require('../db');
const { requireCustomer } = require('../auth');

router.use(requireCustomer);

const METHODS = ['Card', 'PayPal', 'Cash on Delivery'];

class CheckoutError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// Checkout runs in ONE transaction: it commits fully or rolls back fully (NFR-03)
router.post('/', async (req, res) => {
  const addressId = Number(req.body.addressId);
  const method = req.body.paymentMethod;
  if (!METHODS.includes(method)) return res.status(400).json({ error: 'Please choose a payment method.' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // The shipping address must belong to this customer
    const [[address]] = await conn.query(
      'SELECT address_id FROM ADDRESS WHERE address_id = ? AND customer_id = ?', [addressId, req.user.id]);
    if (!address) throw new CheckoutError(400, 'Please choose a shipping address.');

    // Read the cart and LOCK each product row so two shoppers can't buy the last one
    const [items] = await conn.query(
      `SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock_qty, p.is_active
       FROM CART c
       JOIN CART_ITEM ci ON ci.cart_id = c.cart_id
       JOIN PRODUCT p ON p.product_id = ci.product_id
       WHERE c.customer_id = ?
       FOR UPDATE`,
      [req.user.id]
    );
    if (!items.length) throw new CheckoutError(400, 'Your cart is empty.');

    // Reject the whole order if any item has too little stock (FR-21)
    for (const i of items) {
      if (!i.is_active) throw new CheckoutError(409, `${i.name} is no longer available. Please remove it from your cart.`);
      if (i.quantity > i.stock_qty) throw new CheckoutError(409, `Only ${i.stock_qty} of ${i.name} left in stock.`);
    }

    const total = Math.round(items.reduce((s, i) => s + i.quantity * i.price, 0) * 100) / 100;

    const [orderResult] = await conn.query(
      'INSERT INTO ORDERS (customer_id, address_id, status) VALUES (?, ?, ?)',
      [req.user.id, addressId, 'Pending']
    );
    const orderId = orderResult.insertId;

    for (const i of items) {
      // unit_price records the price paid today (business rule)
      await conn.query(
        'INSERT INTO ORDER_ITEM (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, i.product_id, i.quantity, i.price]);
      await conn.query(
        'UPDATE PRODUCT SET stock_qty = stock_qty - ? WHERE product_id = ?', [i.quantity, i.product_id]);
    }

    // Card and PayPal are charged now; cash is collected on delivery
    const paid = method !== 'Cash on Delivery';
    await conn.query(
      'INSERT INTO PAYMENT (order_id, method, amount, status, paid_at) VALUES (?, ?, ?, ?, ?)',
      [orderId, method, total, paid ? 'Paid' : 'Pending', paid ? new Date() : null]);

    // First status row is created by the system, so admin_id is NULL
    await conn.query(
      'INSERT INTO ORDER_STATUS_HISTORY (order_id, admin_id, status, note) VALUES (?, NULL, ?, ?)',
      [orderId, 'Pending', 'Order placed']);

    // Empty the cart (FR-22)
    await conn.query(
      'DELETE ci FROM CART_ITEM ci JOIN CART c ON c.cart_id = ci.cart_id WHERE c.customer_id = ?',
      [req.user.id]);

    await conn.commit();
    res.status(201).json({ orderId, total, status: 'Pending' });
  } catch (e) {
    await conn.rollback();
    if (e instanceof CheckoutError) return res.status(e.status).json({ error: e.message });
    throw e;
  } finally {
    conn.release();
  }
});

router.get('/', async (req, res) => {
  const [rows] = await db.query(
    `SELECT o.order_id AS id, o.order_date AS orderDate, o.status,
            SUM(oi.quantity * oi.unit_price) AS total,
            SUM(oi.quantity) AS itemCount
     FROM ORDERS o
     JOIN ORDER_ITEM oi ON oi.order_id = o.order_id
     WHERE o.customer_id = ?
     GROUP BY o.order_id, o.order_date, o.status
     ORDER BY o.order_date DESC`,
    [req.user.id]
  );
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const [[order]] = await db.query(
    `SELECT o.order_id AS id, o.order_date AS orderDate, o.status,
            a.street, a.city, a.state, a.zip_code AS zipCode,
            pay.method AS paymentMethod, pay.status AS paymentStatus, pay.amount
     FROM ORDERS o
     JOIN ADDRESS a ON a.address_id = o.address_id
     LEFT JOIN PAYMENT pay ON pay.order_id = o.order_id
     WHERE o.order_id = ? AND o.customer_id = ?`,
    [id, req.user.id]
  );
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const [items] = await db.query(
    `SELECT p.product_id AS productId, p.name, p.image_url AS image, oi.quantity, oi.unit_price AS unitPrice,
            ROUND(oi.quantity * oi.unit_price, 2) AS lineTotal
     FROM ORDER_ITEM oi JOIN PRODUCT p ON p.product_id = oi.product_id
     WHERE oi.order_id = ? ORDER BY p.name`, [id]);
  const [history] = await db.query(
    `SELECT status, changed_at AS changedAt, note FROM ORDER_STATUS_HISTORY
     WHERE order_id = ? ORDER BY changed_at, history_id`, [id]);

  order.items = items;
  order.history = history;
  order.total = Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
  res.json(order);
});

module.exports = router;
