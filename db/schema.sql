-- =============================================================
-- Green Corner: Online Plant Shop
-- schema.sql : creates the database, all 12 tables and constraints
-- Works on MySQL 8 (also tested on MariaDB 10.11)
-- Run:  mysql -u root -p < db/schema.sql
-- =============================================================

DROP DATABASE IF EXISTS green_corner;
CREATE DATABASE green_corner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE green_corner;
SET NAMES utf8mb4;

-- ---------- Customers and their addresses ----------
CREATE TABLE CUSTOMER (
  customer_id   INT AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(50)  NOT NULL,
  last_name     VARCHAR(50)  NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password_hash CHAR(60)     NOT NULL,           -- bcrypt hash, never plain text (FR-02)
  phone         VARCHAR(20)  NULL,
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ADDRESS (
  address_id  INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT          NOT NULL,
  street      VARCHAR(120) NOT NULL,
  city        VARCHAR(60)  NOT NULL,
  state       CHAR(2)      NOT NULL,
  zip_code    VARCHAR(10)  NOT NULL,
  is_default  BOOLEAN      DEFAULT FALSE,
  CONSTRAINT fk_address_customer FOREIGN KEY (customer_id)
    REFERENCES CUSTOMER(customer_id) ON DELETE CASCADE
);

-- ---------- Store administrators ----------
CREATE TABLE ADMIN (
  admin_id      INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password_hash CHAR(60)     NOT NULL,
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ---------- Catalog ----------
CREATE TABLE CATEGORY (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(50)  NOT NULL UNIQUE,
  description VARCHAR(255) NULL
);

CREATE TABLE PRODUCT (
  product_id  INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT           NOT NULL,
  name        VARCHAR(100)  NOT NULL,
  description TEXT          NULL,
  price       DECIMAL(8,2)  NOT NULL,
  stock_qty   INT           NOT NULL DEFAULT 0,
  image_url   VARCHAR(255)  NULL,
  is_active   BOOLEAN       DEFAULT TRUE,
  created_at  DATETIME      DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES CATEGORY(category_id),
  CONSTRAINT chk_product_price CHECK (price > 0),
  CONSTRAINT chk_product_stock CHECK (stock_qty >= 0),
  INDEX idx_product_category (category_id),
  INDEX idx_product_price (price)
);

-- 1-to-0..1 subtype: only plants have care details
CREATE TABLE PLANT_CARE (
  product_id   INT PRIMARY KEY,
  care_level   ENUM('Easy','Medium','Hard') NOT NULL,
  sunlight     ENUM('Low','Medium','Bright Indirect','Full Sun') NOT NULL,
  watering     VARCHAR(50) NULL,
  pet_friendly BOOLEAN DEFAULT FALSE,
  CONSTRAINT fk_care_product FOREIGN KEY (product_id)
    REFERENCES PRODUCT(product_id) ON DELETE CASCADE
);

-- ---------- Shopping cart ----------
CREATE TABLE CART (
  cart_id     INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL UNIQUE,                -- at most one cart per customer
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_customer FOREIGN KEY (customer_id)
    REFERENCES CUSTOMER(customer_id) ON DELETE CASCADE
);

CREATE TABLE CART_ITEM (
  cart_id    INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL,
  added_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (cart_id, product_id),              -- a product appears once per cart
  CONSTRAINT fk_cartitem_cart FOREIGN KEY (cart_id) REFERENCES CART(cart_id) ON DELETE CASCADE,
  CONSTRAINT fk_cartitem_product FOREIGN KEY (product_id) REFERENCES PRODUCT(product_id),
  CONSTRAINT chk_cartitem_qty CHECK (quantity > 0)
);

-- ---------- Orders ----------
-- Named ORDERS because ORDER is a reserved word in SQL
CREATE TABLE ORDERS (
  order_id    INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  address_id  INT NOT NULL,
  order_date  DATETIME DEFAULT CURRENT_TIMESTAMP,
  status      ENUM('Pending','Shipped','Delivered','Cancelled') DEFAULT 'Pending',
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES CUSTOMER(customer_id),
  CONSTRAINT fk_orders_address  FOREIGN KEY (address_id)  REFERENCES ADDRESS(address_id),
  INDEX idx_orders_status (status)
);

CREATE TABLE ORDER_ITEM (
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL,
  unit_price DECIMAL(8,2) NOT NULL,               -- price paid, not a copy of PRODUCT.price
  PRIMARY KEY (order_id, product_id),
  CONSTRAINT fk_orderitem_order FOREIGN KEY (order_id) REFERENCES ORDERS(order_id) ON DELETE CASCADE,
  CONSTRAINT fk_orderitem_product FOREIGN KEY (product_id) REFERENCES PRODUCT(product_id),
  CONSTRAINT chk_orderitem_qty CHECK (quantity > 0),
  CONSTRAINT chk_orderitem_price CHECK (unit_price > 0)
);

CREATE TABLE PAYMENT (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL UNIQUE,                 -- at most one payment per order
  method     ENUM('Card','PayPal','Cash on Delivery') NOT NULL,
  amount     DECIMAL(10,2) NOT NULL,
  status     ENUM('Pending','Paid','Refunded') DEFAULT 'Pending',
  paid_at    DATETIME NULL,
  CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES ORDERS(order_id),
  CONSTRAINT chk_payment_amount CHECK (amount >= 0)
);

CREATE TABLE ORDER_STATUS_HISTORY (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  admin_id   INT NULL,                            -- NULL = created by the system at checkout
  status     ENUM('Pending','Shipped','Delivered','Cancelled') NOT NULL,
  changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  note       VARCHAR(255) NULL,
  CONSTRAINT fk_history_order FOREIGN KEY (order_id) REFERENCES ORDERS(order_id) ON DELETE CASCADE,
  CONSTRAINT fk_history_admin FOREIGN KEY (admin_id) REFERENCES ADMIN(admin_id) ON DELETE SET NULL
);
