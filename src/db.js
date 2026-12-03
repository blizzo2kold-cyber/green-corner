// Database connection pool (mysql2, promise API).
// Every query in this project uses ? placeholders, so user input is never
// pasted into SQL text (NFR-01: prevents SQL injection).
const mysql = require('mysql2/promise');
const { connectionOptions } = require('./db-config');

const pool = mysql.createPool({
  ...connectionOptions(),
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true, // return DECIMAL columns as numbers, not strings
  dateStrings: true,
  charset: 'utf8mb4'
});

module.exports = pool;
