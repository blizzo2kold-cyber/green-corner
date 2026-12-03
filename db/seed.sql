-- =============================================================
-- Green Corner: seed.sql : realistic sample data
-- Run after schema.sql:  mysql -u root -p green_corner < db/seed.sql
-- Every account's password is: password123
-- =============================================================
SET NAMES utf8mb4;
USE green_corner;

INSERT INTO CATEGORY (category_id, name, description) VALUES
  (1, 'Indoor Plants', 'Leafy houseplants for every room and light level'),
  (2, 'Succulents', 'Low-water plants that love sun'),
  (3, 'Pots', 'Terracotta, ceramic and hanging planters'),
  (4, 'Soil & Fertilizer', 'Potting mixes, plant food and soil amendments');

INSERT INTO PRODUCT (product_id, category_id, name, description, price, stock_qty, image_url, is_active, created_at) VALUES
  (1, 1, 'Snake Plant', 'Upright, sword-shaped leaves. Nearly impossible to kill and great for bedrooms.', 24.99, 25, '/img/plant.svg', TRUE, '2026-09-02 10:00:00'),
  (2, 1, 'Golden Pothos', 'Trailing vine with heart-shaped, gold-marbled leaves. Perfect for shelves.', 18.5, 30, '/img/plant.svg', TRUE, '2026-09-03 10:00:00'),
  (3, 1, 'ZZ Plant', 'Glossy leaves that tolerate low light and missed waterings.', 29.99, 18, '/img/plant.svg', TRUE, '2026-09-04 10:00:00'),
  (4, 1, 'Monstera Deliciosa', 'The classic split-leaf plant. Grows big in bright, indirect light.', 44.99, 12, '/img/plant.svg', TRUE, '2026-09-05 10:00:00'),
  (5, 1, 'Fiddle Leaf Fig', 'Large violin-shaped leaves. Likes a steady spot and consistent care.', 59.99, 6, '/img/plant.svg', TRUE, '2026-09-06 10:00:00'),
  (6, 1, 'Peace Lily', 'Dark leaves and white blooms; droops to tell you it needs water.', 22.99, 20, '/img/plant.svg', TRUE, '2026-09-07 10:00:00'),
  (7, 1, 'Calathea Medallion', 'Painted leaves that fold up at night. Loves humidity.', 34.99, 9, '/img/plant.svg', TRUE, '2026-09-08 10:00:00'),
  (8, 1, 'Boston Fern', 'Lush, feathery fronds for a bright bathroom or porch.', 19.99, 14, '/img/plant.svg', TRUE, '2026-09-09 10:00:00'),
  (9, 1, 'Spider Plant', 'Arching striped leaves and baby plantlets. Pet safe.', 14.99, 28, '/img/plant.svg', TRUE, '2026-09-10 10:00:00'),
  (10, 1, 'Bird of Paradise', 'Tall, tropical leaves for a sunny corner.', 64.99, 4, '/img/plant.svg', TRUE, '2026-09-11 10:00:00'),
  (11, 1, 'Parlor Palm', 'Soft, feathery palm that handles low light. Pet safe.', 27.5, 0, '/img/plant.svg', TRUE, '2026-09-12 10:00:00'),
  (12, 2, 'Aloe Vera', 'Spiky succulent with soothing gel inside its leaves.', 12.99, 22, '/img/succulent.svg', TRUE, '2026-09-13 10:00:00'),
  (13, 2, 'Echeveria Lola', 'Pastel rosette succulent. Pet safe.', 9.99, 35, '/img/succulent.svg', TRUE, '2026-09-14 10:00:00'),
  (14, 2, 'Jade Plant', 'Thick, coin-shaped leaves on a tree-like stem.', 16.99, 15, '/img/succulent.svg', TRUE, '2026-09-15 10:00:00'),
  (15, 2, 'Haworthia Zebra', 'Small, striped succulent that tolerates less sun. Pet safe.', 11.5, 24, '/img/succulent.svg', TRUE, '2026-09-16 10:00:00'),
  (16, 2, 'String of Pearls', 'Trailing strands of bead-like leaves for a hanging pot.', 21.99, 0, '/img/succulent.svg', TRUE, '2026-09-17 10:00:00'),
  (17, 3, 'Terracotta Pot 6"', 'Classic unglazed clay pot with drainage hole and saucer.', 8.5, 60, '/img/pot.svg', TRUE, '2026-09-18 10:00:00'),
  (18, 3, 'Ceramic Pot 8" White', 'Matte white glazed pot with drainage hole.', 24.0, 20, '/img/pot.svg', TRUE, '2026-09-19 10:00:00'),
  (19, 3, 'Hanging Basket 10"', 'Woven hanging planter with plastic liner and hook.', 18.75, 15, '/img/pot.svg', TRUE, '2026-09-20 10:00:00'),
  (20, 3, 'Self-Watering Planter 12"', 'Built-in reservoir waters your plant for up to two weeks.', 32.0, 10, '/img/pot.svg', TRUE, '2026-09-21 10:00:00'),
  (21, 3, 'Mini Succulent Pot Set (3)', 'Three small ceramic pots sized for succulents.', 15.0, 25, '/img/pot.svg', TRUE, '2026-09-22 10:00:00'),
  (22, 4, 'Indoor Potting Mix 8 qt', 'All-purpose mix for houseplants.', 11.99, 40, '/img/soil.svg', TRUE, '2026-09-23 10:00:00'),
  (23, 4, 'Cactus & Succulent Mix 4 qt', 'Fast-draining gritty mix.', 9.49, 35, '/img/soil.svg', TRUE, '2026-09-24 10:00:00'),
  (24, 4, 'Orchid Bark Mix 4 qt', 'Chunky bark for orchids and aroids.', 7.99, 20, '/img/soil.svg', TRUE, '2026-09-25 10:00:00'),
  (25, 4, 'Liquid Plant Food 8 oz', 'Gentle all-purpose fertilizer; mix with water.', 8.99, 45, '/img/soil.svg', TRUE, '2026-09-26 10:00:00'),
  (26, 4, 'Slow-Release Fertilizer', 'Granules that feed for up to 3 months.', 12.49, 30, '/img/soil.svg', TRUE, '2026-09-27 10:00:00'),
  (27, 4, 'Perlite 4 qt', 'Adds air and drainage to any potting mix.', 6.99, 30, '/img/soil.svg', TRUE, '2026-09-28 10:00:00'),
  (28, 1, 'Holiday Poinsettia', 'Seasonal plant (discontinued after last season).', 19.99, 0, '/img/plant.svg', FALSE, '2026-09-29 10:00:00');

INSERT INTO PLANT_CARE (product_id, care_level, sunlight, watering, pet_friendly) VALUES
  (1, 'Easy', 'Low', 'Every 2–3 weeks', FALSE),
  (2, 'Easy', 'Low', 'Every 7–10 days', FALSE),
  (3, 'Easy', 'Low', 'Every 2–3 weeks', FALSE),
  (4, 'Medium', 'Bright Indirect', 'Every 7–10 days', FALSE),
  (5, 'Hard', 'Bright Indirect', 'Every 7 days', FALSE),
  (6, 'Easy', 'Low', 'Every 7 days', FALSE),
  (7, 'Hard', 'Medium', 'Keep soil lightly moist', TRUE),
  (8, 'Medium', 'Medium', 'Keep soil moist', TRUE),
  (9, 'Easy', 'Medium', 'Every 7 days', TRUE),
  (10, 'Medium', 'Full Sun', 'Every 7–10 days', FALSE),
  (11, 'Easy', 'Low', 'Every 7–10 days', TRUE),
  (12, 'Easy', 'Full Sun', 'Every 3 weeks', FALSE),
  (13, 'Easy', 'Full Sun', 'Every 2–3 weeks', TRUE),
  (14, 'Easy', 'Full Sun', 'Every 2–3 weeks', FALSE),
  (15, 'Easy', 'Bright Indirect', 'Every 2–3 weeks', TRUE),
  (16, 'Medium', 'Bright Indirect', 'Every 2 weeks', FALSE),
  (28, 'Medium', 'Bright Indirect', 'Every 7 days', FALSE);

INSERT INTO CUSTOMER (customer_id, first_name, last_name, email, password_hash, phone, created_at) VALUES
  (1, 'Ama', 'Owusu', 'ama@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '937-555-0101', '2026-09-02 09:00:00'),
  (2, 'Daniel', 'Reyes', 'dreyes@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '937-555-0102', '2026-09-03 09:00:00'),
  (3, 'Priya', 'Shah', 'priya.shah@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', NULL, '2026-09-04 09:00:00'),
  (4, 'Marcus', 'Johnson', 'mjohnson@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '513-555-0104', '2026-09-05 09:00:00'),
  (5, 'Elena', 'Kowalski', 'elena.k@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '614-555-0105', '2026-09-06 09:00:00'),
  (6, 'Kwame', 'Mensah', 'kwame.m@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '937-555-0106', '2026-09-07 09:00:00'),
  (7, 'Sofia', 'Martinez', 'sofia.m@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', NULL, '2026-09-08 09:00:00'),
  (8, 'Liam', 'O''Brien', 'liam.obrien@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '216-555-0108', '2026-09-09 09:00:00'),
  (9, 'Hannah', 'Lee', 'hannah.lee@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '937-555-0109', '2026-09-10 09:00:00'),
  (10, 'Omar', 'Haddad', 'omar.h@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '614-555-0110', '2026-09-11 09:00:00'),
  (11, 'Grace', 'Kim', 'grace.kim@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '513-555-0111', '2026-09-12 09:00:00'),
  (12, 'Noah', 'Bennett', 'noah.b@mail.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', NULL, '2026-09-13 09:00:00');

INSERT INTO ADDRESS (address_id, customer_id, street, city, state, zip_code, is_default) VALUES
  (1, 1, '12 Oak St', 'Dayton', 'OH', '45402', TRUE),
  (2, 2, '48 Maple Ave', 'Kettering', 'OH', '45429', TRUE),
  (3, 3, '301 Elm Dr', 'Columbus', 'OH', '43215', TRUE),
  (4, 4, '7 Riverside Ct', 'Cincinnati', 'OH', '45202', TRUE),
  (5, 5, '95 Brown St', 'Dayton', 'OH', '45409', TRUE),
  (6, 6, '220 Wayne Ave', 'Dayton', 'OH', '45410', TRUE),
  (7, 7, '15 Linden Ave', 'Oakwood', 'OH', '45419', TRUE),
  (8, 8, '63 Shroyer Rd', 'Cleveland', 'OH', '44114', TRUE),
  (9, 9, '400 Main St', 'Dayton', 'OH', '45405', TRUE),
  (10, 10, '18 High St', 'Columbus', 'OH', '43210', TRUE),
  (11, 11, '77 College Hill Rd', 'Cincinnati', 'OH', '45224', TRUE),
  (12, 12, '5 Lakeview Ter', 'Springfield', 'OH', '45503', TRUE),
  (13, 1, '1450 Campus Dr, Apt 3', 'Dayton', 'OH', '45435', FALSE),
  (14, 4, '88 Vine St', 'Cincinnati', 'OH', '45202', FALSE);

INSERT INTO ADMIN (admin_id, username, email, password_hash, created_at) VALUES
  (1, 'admin', 'admin@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (2, 'samuel', 'samuel@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (3, 'jlopez', 'jlopez@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (4, 'mchen', 'mchen@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (5, 'rpatel', 'rpatel@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (6, 'tnguyen', 'tnguyen@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (7, 'abrown', 'abrown@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (8, 'kdavis', 'kdavis@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (9, 'swilson', 'swilson@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00'),
  (10, 'emoore', 'emoore@greencorner.com', '$2b$10$liScKX9yQ8WEeQIL7uMHsOzsUwAV23vFOEo6u7/Ku4izeQXunV7qy', '2026-08-25 08:00:00');

INSERT INTO CART (cart_id, customer_id, created_at, updated_at) VALUES
  (1, 1, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (2, 2, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (3, 3, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (4, 4, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (5, 5, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (6, 6, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (7, 7, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (8, 8, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (9, 9, '2026-11-20 12:00:00', '2026-11-28 18:30:00'),
  (10, 10, '2026-11-20 12:00:00', '2026-11-28 18:30:00');

INSERT INTO CART_ITEM (cart_id, product_id, quantity, added_at) VALUES
  (1, 4, 1, '2026-11-27 15:00:00'),
  (1, 17, 1, '2026-11-27 15:00:00'),
  (2, 13, 3, '2026-11-27 15:00:00'),
  (2, 21, 1, '2026-11-27 15:00:00'),
  (3, 6, 1, '2026-11-27 15:00:00'),
  (4, 2, 2, '2026-11-27 15:00:00'),
  (4, 25, 1, '2026-11-27 15:00:00'),
  (5, 9, 1, '2026-11-27 15:00:00'),
  (6, 12, 1, '2026-11-27 15:00:00'),
  (6, 23, 1, '2026-11-27 15:00:00'),
  (7, 7, 1, '2026-11-27 15:00:00'),
  (8, 3, 1, '2026-11-27 15:00:00'),
  (9, 14, 2, '2026-11-27 15:00:00'),
  (10, 18, 1, '2026-11-27 15:00:00'),
  (10, 22, 1, '2026-11-27 15:00:00');

INSERT INTO ORDERS (order_id, customer_id, address_id, order_date, status) VALUES
  (1, 1, 1, '2026-10-02 14:12:00', 'Delivered'),
  (2, 2, 2, '2026-10-05 10:30:00', 'Delivered'),
  (3, 3, 3, '2026-10-11 19:45:00', 'Delivered'),
  (4, 4, 4, '2026-10-18 08:05:00', 'Cancelled'),
  (5, 5, 5, '2026-10-24 16:20:00', 'Delivered'),
  (6, 6, 6, '2026-11-01 11:00:00', 'Delivered'),
  (7, 1, 13, '2026-11-06 20:15:00', 'Shipped'),
  (8, 7, 7, '2026-11-10 13:40:00', 'Shipped'),
  (9, 8, 8, '2026-11-15 09:25:00', 'Shipped'),
  (10, 9, 9, '2026-11-21 17:55:00', 'Pending'),
  (11, 10, 10, '2026-11-26 12:10:00', 'Pending'),
  (12, 11, 11, '2026-11-29 15:35:00', 'Pending');

INSERT INTO ORDER_ITEM (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 24.99),
  (1, 17, 2, 8.5),
  (2, 4, 1, 44.99),
  (2, 22, 1, 11.99),
  (3, 13, 2, 9.99),
  (3, 21, 1, 15.0),
  (3, 23, 1, 9.49),
  (4, 5, 1, 59.99),
  (5, 28, 2, 19.99),
  (5, 25, 1, 8.99),
  (6, 9, 1, 14.99),
  (6, 19, 1, 18.75),
  (7, 7, 1, 34.99),
  (7, 18, 1, 24.0),
  (8, 2, 2, 18.5),
  (8, 26, 1, 12.49),
  (9, 12, 1, 12.99),
  (9, 14, 1, 16.99),
  (9, 23, 2, 9.49),
  (10, 10, 1, 64.99),
  (10, 20, 1, 32.0),
  (11, 3, 1, 29.99),
  (11, 6, 1, 22.99),
  (12, 15, 3, 11.5),
  (12, 21, 1, 15.0);

INSERT INTO PAYMENT (payment_id, order_id, method, amount, status, paid_at) VALUES
  (1, 1, 'Card', 41.99, 'Paid', '2026-10-02 14:12:00'),
  (2, 2, 'PayPal', 56.98, 'Paid', '2026-10-05 10:30:00'),
  (3, 3, 'Card', 44.47, 'Paid', '2026-10-11 19:45:00'),
  (4, 4, 'Card', 59.99, 'Refunded', '2026-10-18 08:05:00'),
  (5, 5, 'Cash on Delivery', 48.97, 'Paid', '2026-10-28 16:20:00'),
  (6, 6, 'Card', 33.74, 'Paid', '2026-11-01 11:00:00'),
  (7, 7, 'PayPal', 58.99, 'Paid', '2026-11-06 20:15:00'),
  (8, 8, 'Card', 49.49, 'Paid', '2026-11-10 13:40:00'),
  (9, 9, 'Cash on Delivery', 48.96, 'Pending', NULL),
  (10, 10, 'Card', 96.99, 'Paid', '2026-11-21 17:55:00'),
  (11, 11, 'PayPal', 52.98, 'Paid', '2026-11-26 12:10:00'),
  (12, 12, 'Cash on Delivery', 49.5, 'Pending', NULL);

INSERT INTO ORDER_STATUS_HISTORY (order_id, admin_id, status, changed_at, note) VALUES
  (1, NULL, 'Pending', '2026-10-02 14:12:00', 'Order placed'),
  (1, 2, 'Shipped', '2026-10-03 17:12:00', 'Shipped via USPS'),
  (1, 2, 'Delivered', '2026-10-06 14:12:00', 'Delivered'),
  (2, NULL, 'Pending', '2026-10-05 10:30:00', 'Order placed'),
  (2, 3, 'Shipped', '2026-10-06 13:30:00', 'Shipped via USPS'),
  (2, 3, 'Delivered', '2026-10-09 10:30:00', 'Delivered'),
  (3, NULL, 'Pending', '2026-10-11 19:45:00', 'Order placed'),
  (3, 1, 'Shipped', '2026-10-12 22:45:00', 'Shipped via USPS'),
  (3, 1, 'Delivered', '2026-10-15 19:45:00', 'Delivered'),
  (4, NULL, 'Pending', '2026-10-18 08:05:00', 'Order placed'),
  (4, 2, 'Cancelled', '2026-10-18 13:05:00', 'Cancelled at customer request'),
  (5, NULL, 'Pending', '2026-10-24 16:20:00', 'Order placed'),
  (5, 3, 'Shipped', '2026-10-25 19:20:00', 'Shipped via USPS'),
  (5, 3, 'Delivered', '2026-10-28 16:20:00', 'Delivered'),
  (6, NULL, 'Pending', '2026-11-01 11:00:00', 'Order placed'),
  (6, 1, 'Shipped', '2026-11-02 14:00:00', 'Shipped via USPS'),
  (6, 1, 'Delivered', '2026-11-05 11:00:00', 'Delivered'),
  (7, NULL, 'Pending', '2026-11-06 20:15:00', 'Order placed'),
  (7, 2, 'Shipped', '2026-11-07 23:15:00', 'Shipped via USPS'),
  (8, NULL, 'Pending', '2026-11-10 13:40:00', 'Order placed'),
  (8, 3, 'Shipped', '2026-11-11 16:40:00', 'Shipped via USPS'),
  (9, NULL, 'Pending', '2026-11-15 09:25:00', 'Order placed'),
  (9, 1, 'Shipped', '2026-11-16 12:25:00', 'Shipped via USPS'),
  (10, NULL, 'Pending', '2026-11-21 17:55:00', 'Order placed'),
  (11, NULL, 'Pending', '2026-11-26 12:10:00', 'Order placed'),
  (12, NULL, 'Pending', '2026-11-29 15:35:00', 'Order placed');
