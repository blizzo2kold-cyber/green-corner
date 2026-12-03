// GET    /api/cart                      (FR-18)
// POST   /api/cart/items                (FR-15)
// PATCH  /api/cart/items/:productId     (FR-16)
// DELETE /api/cart/items/:productId     (FR-17)
const router = require('express').Router();
const db = require('../db');
const { requireCustomer } = require('../auth');

router.use(requireCustomer);

// Each customer has at most one cart; create it the first time it is needed.
async function cartIdFor(customerId) {
  await db.query('INSERT IGNORE INTO CART (customer_id) VALUES (?)', [customerId]);
  const [[row]] = await db.query('SELECT cart_id FROM CART WHERE customer_id = ?', [customerId]);
  return row.cart_id;
}

async function readCart(customerId) {
  const cartId = await cartIdFor(customerId);
  // Line totals and the cart total are calculated, not stored
  const [items] = await db.query(
    `SELECT p.product_id AS productId, p.name, p.price, p.image_url AS image,
            p.stock_qty AS stock, p.is_active AS isActive, ci.quantity,
            ROUND(ci.quantity * p.price, 2) AS lineTotal
     FROM CART_ITEM ci
     JOIN PRODUCT p ON p.product_id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.added_at, p.name`,
    [cartId]
  );
  const total = Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return { cartId, items, count, total };
}

router.get('/', async (req, res) => {
  res.json(await readCart(req.user.id));
});

router.post('/items', async (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity || 1);
  if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ error: 'Quantity must be at least 1.' });

  const [[product]] = await db.query(
    'SELECT stock_qty, is_active FROM PRODUCT WHERE product_id = ?', [productId]);
  if (!product || !product.is_active) return res.status(404).json({ error: 'Product not found.' });
  if (product.stock_qty < 1) return res.status(409).json({ error: 'This product is out of stock.' });

  const cartId = await cartIdFor(req.user.id);
  const [[existing]] = await db.query(
    'SELECT quantity FROM CART_ITEM WHERE cart_id = ? AND product_id = ?', [cartId, productId]);
  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > product.stock_qty) {
    return res.status(409).json({ error: `Only ${product.stock_qty} in stock.` });
  }
  // A product appears once per cart; adding again raises the quantity
  await db.query(
    `INSERT INTO CART_ITEM (cart_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = ?`,
    [cartId, productId, newQty, newQty]
  );
  res.status(201).json(await readCart(req.user.id));
});

router.patch('/items/:productId', async (req, res) => {
  const productId = Number(req.params.productId);
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ error: 'Quantity must be at least 1.' });

  const [[product]] = await db.query('SELECT stock_qty FROM PRODUCT WHERE product_id = ?', [productId]);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  if (quantity > product.stock_qty) return res.status(409).json({ error: `Only ${product.stock_qty} in stock.` });

  const cartId = await cartIdFor(req.user.id);
  const [r] = await db.query(
    'UPDATE CART_ITEM SET quantity = ? WHERE cart_id = ? AND product_id = ?', [quantity, cartId, productId]);
  if (!r.affectedRows) return res.status(404).json({ error: 'That item is not in your cart.' });
  res.json(await readCart(req.user.id));
});

router.delete('/items/:productId', async (req, res) => {
  const cartId = await cartIdFor(req.user.id);
  await db.query('DELETE FROM CART_ITEM WHERE cart_id = ? AND product_id = ?', [cartId, Number(req.params.productId)]);
  res.json(await readCart(req.user.id));
});

module.exports = router;
