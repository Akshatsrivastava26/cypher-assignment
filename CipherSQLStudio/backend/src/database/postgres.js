const { Pool } = require('pg');

/**
 * PostgreSQL connection pool.
 *
 * A pool is preferred over single client connections because:
 *  - It reuses existing connections (performance)
 *  - It handles connection drops automatically
 *  - It limits max concurrent connections to the DB
 */
const pool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.PG_PORT) || 5432,
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE || 'sql_assignments',
  max: 10,                    // max pool size
  idleTimeoutMillis: 30000,   // release idle client after 30 s
  connectionTimeoutMillis: 2000,
  statement_timeout: parseInt(process.env.QUERY_TIMEOUT_MS) || 5000,
});

// Verify connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌  PostgreSQL connection error:', err.message);
  } else {
    console.log('✅  PostgreSQL connected:', process.env.PG_HOST || 'localhost');
    release();
  }
});

pool.on('error', (err) => {
  console.error('❌  Unexpected PostgreSQL pool error:', err.message);
});

module.exports = pool;
