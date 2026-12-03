// GET /api/categories        (FR-06, FR-07)
// GET /api/products          (FR-07 to FR-12, FR-14)
// GET /api/products/:id      (FR-13)
const router = require('express').Router();
const db = require('../db');

const PRODUCT_COLUMNS = `
  p.product_id AS id, p.name, p.description, p.price, p.stock_qty AS stock,
  p.image_url AS image, p.created_at AS createdAt,
  c.category_id AS categoryId, c.name AS category,
  pc.care_level AS careLevel, pc.sunlight, pc.watering, pc.pet_friendly AS petFriendly`;

router.get('/categories', async (req, res) => {
  const [rows] = await db.query(`
    SELECT c.category_id AS id, c.name, c.description,
           COUNT(p.product_id) AS productCount
    FROM CATEGORY c
    LEFT JOIN PRODUCT p ON p.category_id = c.category_id AND p.is_active = TRUE
    GROUP BY c.category_id, c.name, c.description
    ORDER BY c.category_id`);
  res.json(rows);
});

router.get('/products', async (req, res) => {
  const { category, minPrice, maxPrice, care, sun, q, sort, featured } = req.query;
  const where = ['p.is_active = TRUE']; // inactive products are hidden (FR-14)
  const params = [];

  if (category) { where.push('p.category_id = ?'); params.push(Number(category)); }
  if (minPrice) { where.push('p.price >= ?'); params.push(Number(minPrice)); }
  if (maxPrice) { where.push('p.price <= ?'); params.push(Number(maxPrice)); }
  if (care) {
    const levels = String(care).split(',').filter(Boolean);
    where.push(`pc.care_level IN (${levels.map(() => '?').join(',')})`);
    params.push(...levels);
  }
  if (sun) {
    const suns = String(sun).split(',').filter(Boolean);
    where.push(`pc.sunlight IN (${suns.map(() => '?').join(',')})`);
    params.push(...suns);
  }
  if (q) {
    where.push('(p.name LIKE ? OR p.description LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (featured) where.push('p.stock_qty > 0 AND pc.product_id IS NOT NULL');

  // Sort options come from a fixed list, never from raw user text
  const ORDER = {
    price_asc: 'p.price ASC',
    price_desc: 'p.price DESC',
    newest: 'p.created_at DESC',
    name: 'p.name ASC'
  };
  const orderBy = ORDER[sort] || ORDER.name;
  const limit = featured ? 'LIMIT 8' : '';

  const [rows] = await db.query(
    `SELECT ${PRODUCT_COLUMNS}
     FROM PRODUCT p
     JOIN CATEGORY c ON c.category_id = p.category_id
     LEFT JOIN PLANT_CARE pc ON pc.product_id = p.product_id
     WHERE ${where.join(' AND ')}
     ORDER BY ${orderBy} ${limit}`,
    params
  );
  res.json(rows);
});

router.get('/products/:id', async (req, res) => {
  const [rows] = await db.query(
    `SELECT ${PRODUCT_COLUMNS}
     FROM PRODUCT p
     JOIN CATEGORY c ON c.category_id = p.category_id
     LEFT JOIN PLANT_CARE pc ON pc.product_id = p.product_id
     WHERE p.product_id = ? AND p.is_active = TRUE`,
    [Number(req.params.id)]
  );
  if (!rows.length) return res.status(404).json({ error: 'Product not found.' });
  res.json(rows[0]);
});

module.exports = router;
