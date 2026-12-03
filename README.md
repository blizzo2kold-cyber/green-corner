# Green Corner: Online Plant Shop

CS3550 Database Class Group Project · Instructor: Bohan

A plant shop where customers browse, filter and buy houseplants, pots and plant-care supplies, and admins manage the catalog, stock and orders.

- **Front end:** HTML, CSS and plain JavaScript (`public/`)
- **Back end:** Node.js + Express REST API (`server.js`, `src/`)
- **Database:** MySQL 8, 12 tables in 3NF (`db/`)

> **Don't want to install anything?** See **[HOSTING.md](HOSTING.md)** to run the site online with Railway (public link) or GitHub Codespaces (runs in your browser).

---

## 1. What you need installed

1. **Node.js 18 or newer**: <https://nodejs.org> (choose the LTS version)
2. **MySQL 8**: MySQL Community Server, plus MySQL Workbench if you want a visual tool. Remember the root password you set during install.

Check that both work by opening a terminal (Command Prompt / PowerShell on Windows, Terminal on Mac):

```
node -v
mysql --version
```

If `mysql` isn't found, that's OK: use MySQL Workbench for step 2 below instead.

## 2. Create the database

**Option A: terminal**, from inside the `green-corner` folder:

```
mysql -u root -p < db/schema.sql
mysql -u root -p green_corner < db/seed.sql
```

**Option B: MySQL Workbench**: open `db/schema.sql`, click the lightning bolt to run it, then open and run `db/seed.sql`.

**Option C: npm**: after step 3's `npm install` and `.env`, run `npm run setup-db`. It does the same as the two files above.

This creates the `green_corner` database with all 12 tables and sample data. **Run both files again any time you want to reset the data**, for example right before the live demo.

## 3. Configure and start the server

```
npm install
```

Copy `.env.example` to a new file named `.env` and put your MySQL password in `DB_PASSWORD`.

```
npm start
```

Open **http://localhost:3000**. You should see the homepage with plants.

## 4. Log in

Every sample account uses the password **`password123`**.

| Who | Where | Login |
|---|---|---|
| Customer | http://localhost:3000/login.html | `ama@mail.com` (has past orders, a saved cart and two addresses) |
| Admin | http://localhost:3000/admin/login.html | username `admin` |

You can also register a brand-new customer from the Log in page.

## 5. Run the automated tests

Reset the data (step 2), start the server, then in a **second** terminal:

```
npm test
```

It runs 14 test cases against the API and prints PASS or FAIL for each. See `docs/TEST_CASES.md` for the full list.

---

## Live demo script (about 5 minutes)

Reset the database first (step 2). Use two browser windows: one for the customer, one (or a private window) for the admin.

**Customer**
1. Homepage → click **Indoor Plants**. Tick **Easy** care and **Low** sunlight; the list updates. Note that Parlor Palm shows *Out of stock*.
2. Search for `pothos` in the header.
3. Register a new account (or log in as `ama@mail.com`).
4. Open a plant, set quantity 2, **Add to cart**. Add a pot from the Pots category.
5. Open the cart, press **+** and **−**, remove an item.
6. **Checkout**: pick an address (or add one), choose a payment method, **Place order**. The confirmation shows the order number and total.
7. **My orders**: open the new order to see items, address, payment and the status timeline.

**Admin**
8. Log in at `/admin/login.html`. The red tile is the out-of-stock count.
9. **Orders**: filter by *Pending*, then **Mark shipped** on the order you just placed.
10. Back in the customer window, refresh **My orders**: the status is now *Shipped* with a new timeline entry.
11. **Products**: **+ Add product** (try a plant, so the care fields show), change a stock number and **Save**, then **Delete** *Golden Pothos*. Because it is in past orders, it is hidden from the shop instead of deleted.

**Optional:** in MySQL Workbench, run `SELECT * FROM ORDERS ORDER BY order_id DESC;` to show the new order really is in the database.

---

## Project structure

```
green-corner/
├── db/
│   ├── schema.sql        creates the database, 12 tables, keys, CHECKs, indexes
│   ├── seed.sql          sample data (10+ rows in every table except CATEGORY)
│   └── queries.sql       8 key SQL queries (select, insert, update, delete)
├── src/
│   ├── db.js             MySQL connection pool (mysql2)
│   ├── db-config.js      reads database settings from .env, Railway or a URL
│   ├── setup-db.js       creates the tables and sample data (npm run setup-db)
│   ├── auth.js           JWT login tokens and role checks
│   └── routes/           auth, catalog, addresses, cart, orders, admin
├── public/               web pages, styles, scripts and images
│   └── admin/            admin login and dashboard
├── tests/api-tests.js    14 automated test cases (npm test)
├── docs/                 test cases and bug fix report
├── .devcontainer/        GitHub Codespaces setup (Node.js + MySQL 8)
├── HOSTING.md            how to run it online with Railway or Codespaces
├── server.js             Express app
├── .env.example          settings template
└── package.json
```

## REST API

All request and response bodies are JSON. Routes marked 🔒 need a customer token; 🛡 need an admin token (`Authorization: Bearer <token>`).

| Method | Route | Purpose | Requirement |
|---|---|---|---|
| POST | `/api/auth/register` | Create a customer account | FR-01, FR-02 |
| POST | `/api/auth/login` | Customer login, returns a token | FR-03 |
| POST | `/api/admin/login` | Admin login, returns an admin token | FR-26 |
| GET | `/api/categories` | The four categories with product counts | FR-06, FR-07 |
| GET | `/api/products?category=&minPrice=&maxPrice=&care=&sun=&q=&sort=` | Products with filters, search and sorting | FR-07 to FR-12 |
| GET | `/api/products/:id` | One product with care details | FR-13 |
| GET, POST | `/api/addresses` 🔒 | List or add the customer's addresses | FR-05 |
| PUT | `/api/addresses/:id` 🔒 | Edit an address or make it the default | FR-05 |
| GET | `/api/cart` 🔒 | Current cart with line totals | FR-18 |
| POST | `/api/cart/items` 🔒 | Add a product `{productId, quantity}` | FR-15 |
| PATCH | `/api/cart/items/:productId` 🔒 | Change quantity `{quantity}` | FR-16 |
| DELETE | `/api/cart/items/:productId` 🔒 | Remove an item | FR-17 |
| POST | `/api/orders` 🔒 | Checkout `{addressId, paymentMethod}` in one transaction | FR-19 to FR-23 |
| GET | `/api/orders` 🔒 | The customer's order history | FR-24 |
| GET | `/api/orders/:id` 🔒 | One order with items, payment and status timeline | FR-25 |
| GET | `/api/admin/stats` 🛡 | Dashboard numbers | FR-26 |
| GET | `/api/admin/products` 🛡 | All products, including hidden ones | FR-28 |
| POST | `/api/admin/products` 🛡 | Add a product (with care details for plants) | FR-27 |
| PUT | `/api/admin/products/:id` 🛡 | Edit a product | FR-28 |
| DELETE | `/api/admin/products/:id` 🛡 | Delete, or deactivate if it has orders | FR-29 |
| PATCH | `/api/admin/products/:id/stock` 🛡 | Update stock `{stock}` | FR-30 |
| GET | `/api/admin/orders?status=` 🛡 | All orders, filtered by status | FR-31 |
| PATCH | `/api/admin/orders/:id/status` 🛡 | Change status `{status}` and log it | FR-32 |

`sort` can be `name`, `price_asc`, `price_desc` or `newest`. `care` and `sun` accept several values separated by commas, e.g. `care=Easy,Medium`.

## How the business rules are enforced

| Rule | Where |
|---|---|
| Passwords stored only as bcrypt hashes | `src/routes/auth.js` (bcryptjs, same hash format as bcrypt) |
| All SQL uses `?` placeholders (no SQL injection) | every file in `src/routes/` |
| Price > 0, stock ≥ 0, quantity > 0 | `CHECK` constraints in `schema.sql`, and checked again in the API |
| One cart per customer; a product appears once per cart | `UNIQUE (customer_id)` on CART; composite key on CART_ITEM |
| Checkout is all-or-nothing | `POST /api/orders` runs in one transaction with `SELECT … FOR UPDATE` on the products |
| Order items keep the price paid | `ORDER_ITEM.unit_price` is copied from the product at checkout |
| Status only moves forward; Cancelled only from Pending | `NEXT` table in `src/routes/admin.js` |
| Every status change is logged with the admin and time | same transaction writes `ORDER_STATUS_HISTORY` |
| Cancelling puts items back in stock and refunds; delivering a cash order marks it paid | `PATCH /api/admin/orders/:id/status` |
| Products in past orders are hidden, not deleted | `DELETE /api/admin/products/:id` |
| Customers can't reach admin routes | `requireAdmin` middleware checks the token's role |

## Notes

- **CATEGORY has 4 rows, not 10.** The design uses exactly four categories (Indoor Plants, Succulents, Pots, Soil & Fertilizer). Every other table has 10 or more rows. If your instructor requires 10 in every table, add rows to the `CATEGORY` insert in `seed.sql`.
- Product images are simple illustrations, one per category, in `public/img/`.
- No real payment is taken; the payment method is recorded in the PAYMENT table.
