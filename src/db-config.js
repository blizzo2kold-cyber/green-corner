// Reads the MySQL connection settings from environment variables.
// Works with our own names (DB_HOST, DB_USER, …, set in .env),
// with Railway's MySQL names (MYSQLHOST, MYSQLUSER, …),
// or with one connection URL (DATABASE_URL or MYSQL_URL).
function connectionOptions() {
  const e = process.env;
  const url = e.DATABASE_URL || e.MYSQL_URL;
  let opts;
  if (url) {
    const u = new URL(url);
    opts = {
      host: u.hostname,
      port: Number(u.port || 3306),
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
      database: e.DB_NAME || u.pathname.replace(/^\//, '') || 'green_corner'
    };
  } else {
    opts = {
      host: e.DB_HOST || e.MYSQLHOST || 'localhost',
      port: Number(e.DB_PORT || e.MYSQLPORT || 3306),
      user: e.DB_USER || e.MYSQLUSER || 'root',
      password: e.DB_PASSWORD ?? e.MYSQLPASSWORD ?? '',
      database: e.DB_NAME || e.MYSQLDATABASE || 'green_corner'
    };
  }

  // MySQL 8 logs in with "caching_sha2_password". Without an encrypted (TLS) connection,
  // the driver must fetch the server's public key, which it blocks by default.
  // We allow it only on Railway's private network (*.railway.internal), which is
  // already isolated between your own services, or when DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true.
  opts.allowPublicKeyRetrieval =
    e.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true' || opts.host.endsWith('.railway.internal');

  return opts;
}

module.exports = { connectionOptions };
