// Creates the 12 tables and loads the sample data from db/schema.sql and db/seed.sql,
// so the project can run on hosts where you can't open MySQL Workbench
// (Railway, GitHub Codespaces). Existing Green Corner tables are dropped first.
//
//   npm run setup-db          reset the database by hand
//   AUTO_SETUP_DB=true        server.js runs this on start if the tables don't exist yet
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { connectionOptions } = require('./db-config');

const TABLES = ['ORDER_STATUS_HISTORY', 'PAYMENT', 'ORDER_ITEM', 'ORDERS', 'CART_ITEM', 'CART',
  'PLANT_CARE', 'PRODUCT', 'CATEGORY', 'ADMIN', 'ADDRESS', 'CUSTOMER'];

// Remove the lines that pick or recreate the database, so the scripts run
// inside whichever database this host gives us (Railway's is called "railway").
function readSql(file) {
  return fs.readFileSync(path.join(__dirname, '..', 'db', file), 'utf8')
    .split('\n')
    .filter(line => !/^\s*(DROP DATABASE|CREATE DATABASE|USE)\b/i.test(line))
    .join('\n');
}

async function connectWithRetry(options, tries = 60) {
  for (let i = 1; ; i++) {
    try {
      return await mysql.createConnection(options);
    } catch (e) {
      if (i >= tries) throw e;
      console.log(`Waiting for MySQL to start (${e.code || e.message})…`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

async function setupDatabase() {
  const opts = connectionOptions();
  const dbName = opts.database;
  // Connect without a database first, so we can create it if it's missing
  const conn = await connectWithRetry({ ...opts, database: undefined, multipleStatements: true });
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.changeUser({ database: dbName });
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const t of TABLES) await conn.query(`DROP TABLE IF EXISTS \`${t}\``);
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    await conn.query(readSql('schema.sql'));
    await conn.query(readSql('seed.sql'));
    const [[{ n }]] = await conn.query('SELECT COUNT(*) AS n FROM PRODUCT');
    console.log(`Database "${dbName}" is ready: 12 tables created, ${n} products loaded.`);
  } finally {
    await conn.end();
  }
}

async function tablesExist() {
  const conn = await connectWithRetry({ ...connectionOptions(), database: undefined });
  try {
    const [rows] = await conn.query(
      "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = ? AND table_name = 'CUSTOMER'",
      [connectionOptions().database]);
    return rows[0].n > 0;
  } finally {
    await conn.end();
  }
}

module.exports = { setupDatabase, tablesExist };

if (require.main === module) {
  require('dotenv').config({ quiet: true });
  setupDatabase().then(() => process.exit(0)).catch(e => {
    console.error('Database setup failed:', e.message);
    process.exit(1);
  });
}
