// Green Corner: Express server
// Serves the web pages from /public and the REST API under /api.
require('dotenv').config({ quiet: true });
const path = require('path');
const express = require('express');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// REST API
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api', require('./src/routes/catalog'));     // /api/categories, /api/products
app.use('/api/addresses', require('./src/routes/addresses'));
app.use('/api/cart', require('./src/routes/cart'));
app.use('/api/orders', require('./src/routes/orders'));
app.use('/api/admin', require('./src/routes/admin'));

// Unknown API route
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Error handler: log the details, send a simple message
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Something went wrong on the server.' : err.message });
});

const PORT = Number(process.env.PORT || 3000);
async function start() {
  // On hosts like Railway, create the tables and sample data the first time the site starts
  // RESET_DB_ON_START=true puts the sample data back on every start (use once, then remove it)
  if (process.env.AUTO_SETUP_DB === 'true' || process.env.RESET_DB_ON_START === 'true') {
    const { setupDatabase, tablesExist } = require('./src/setup-db');
    if (process.env.RESET_DB_ON_START === 'true' || !(await tablesExist())) await setupDatabase();
  }
  app.listen(PORT, () => console.log(`Green Corner running at http://localhost:${PORT}`));
}

if (require.main === module) {
  start().catch(e => {
    console.error('Could not start:', e.message);
    process.exit(1);
  });
}
module.exports = app;
