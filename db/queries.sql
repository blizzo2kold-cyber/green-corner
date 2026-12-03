-- =============================================================
-- Green Corner: queries.sql : key SQL queries (Phase 4)
-- The API runs these same queries with ? placeholders bound by mysql2.
-- Here the placeholders are replaced with sample values so you can run
-- the file directly:  mysql -u root -p green_corner < db/queries.sql
-- =============================================================
USE green_corner;
SET NAMES utf8mb4;

-- 1. READ: filter plants by price range and sunlight (FR-08, FR-10)
SELECT p.name, p.price, pc.care_level, pc.sunlight
FROM PRODUCT p
JOIN PLANT_CARE pc USING (product_id)
WHERE p.is_active = TRUE
  AND p.price BETWEEN 10 AND 30
  AND pc.sunlight = 'Low'
ORDER BY p.price;

-- 2. CREATE: add a product to a cart; if it is already there, raise the quantity (FR-15)
INSERT INTO CART_ITEM (cart_id, product_id, quantity)
VALUES (1, 9, 1)
ON DUPLICATE KEY UPDATE quantity = quantity + 1;

-- 3. READ: a customer's order history with totals calculated, not stored (FR-24)
SELECT o.order_id, o.order_date, o.status,
       SUM(oi.quantity * oi.unit_price) AS total
FROM ORDERS o
JOIN ORDER_ITEM oi USING (order_id)
WHERE o.customer_id = 1
GROUP BY o.order_id, o.order_date, o.status
ORDER BY o.order_date DESC;

-- 4. UPDATE: ship a pending order (forward-only status) and log the change (FR-32)
UPDATE ORDERS SET status = 'Shipped'
WHERE order_id = 10 AND status = 'Pending';
INSERT INTO ORDER_STATUS_HISTORY (order_id, admin_id, status, note)
VALUES (10, 1, 'Shipped', 'Shipped via USPS');

-- 5. DELETE: remove an item from a cart (FR-17)
DELETE FROM CART_ITEM
WHERE cart_id = 1 AND product_id = 9;

-- 6. UPDATE: restock a product (FR-30)
UPDATE PRODUCT SET stock_qty = stock_qty + 10 WHERE product_id = 11;

-- 7. READ: admin view of low-stock and out-of-stock products
SELECT p.product_id, p.name, c.name AS category, p.stock_qty
FROM PRODUCT p
JOIN CATEGORY c USING (category_id)
WHERE p.is_active = TRUE AND p.stock_qty < 5
ORDER BY p.stock_qty, p.name;

-- 8. READ: best-selling products by units sold
SELECT p.name, SUM(oi.quantity) AS units_sold,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM ORDER_ITEM oi
JOIN PRODUCT p USING (product_id)
JOIN ORDERS o USING (order_id)
WHERE o.status <> 'Cancelled'
GROUP BY p.product_id, p.name
ORDER BY units_sold DESC
LIMIT 5;
