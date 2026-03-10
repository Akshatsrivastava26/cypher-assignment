const pool = require('../database/postgres');

// ─── Blocked SQL keywords that could modify data or the DB structure ─────────
const BLOCKED_KEYWORDS = [
  'INSERT', 'UPDATE', 'DELETE', 'DROP', 'TRUNCATE', 'ALTER',
  'CREATE', 'RENAME', 'REPLACE', 'MERGE', 'UPSERT',
  'GRANT', 'REVOKE', 'EXECUTE', 'CALL', 'DO',
  'COPY', 'VACUUM', 'ANALYZE', 'CLUSTER', 'REINDEX',
  'SET', 'RESET', 'LOAD', 'LISTEN', 'NOTIFY',
];

// Characters that could signal SQL injection attempts
const DANGEROUS_PATTERNS = [
  /;\s*\w/,             // multiple statements  (e.g. "SELECT 1; DROP TABLE")
  /--/,                 // inline comment used to nullify rest of query
  /\/\*/,              // block comment open
  /\*\//,             // block comment close
  /xp_/i,              // SQL Server style stored procs (belt & braces)
];

/**
 * Sanitizes a SQL string.
 * Throws a QueryError if the query contains forbidden operations.
 *
 * @param {string} sql
 * @throws {{ isQueryError: true, message: string }}
 */
const sanitizeQuery = (sql) => {
  if (!sql || typeof sql !== 'string') {
    const err = new Error('Query must be a non-empty string.');
    err.isQueryError = true;
    throw err;
  }

  const upperSql = sql.toUpperCase().trim();

  // Strip string literals before keyword scanning to prevent false positives
  const stripped = upperSql.replace(/'[^']*'/g, "''");

  for (const keyword of BLOCKED_KEYWORDS) {
    // Match the keyword as a whole word (not inside identifiers)
    const regex = new RegExp(`\\b${keyword}\\b`);
    if (regex.test(stripped)) {
      const err = new Error(
        `Query contains a forbidden keyword: "${keyword}". Only SELECT statements are allowed.`
      );
      err.isQueryError = true;
      throw err;
    }
  }

  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(sql)) {
      const err = new Error(
        'Query contains potentially unsafe patterns (e.g. multiple statements or comments).'
      );
      err.isQueryError = true;
      throw err;
    }
  }

  // Must start with SELECT (after trimming whitespace / newlines)
  if (!/^\s*SELECT\b/i.test(sql)) {
    const err = new Error('Only SELECT queries are permitted.');
    err.isQueryError = true;
    throw err;
  }
};

/**
 * Executes a sanitized SQL query inside a read-only transaction.
 *
 * @param {string} sql        – raw SQL from the client
 * @param {string} _slug      – assignment slug (reserved for future row-level security)
 * @returns {{ columns: string[], rows: object[], rowCount: number }}
 */
const runQuery = async (sql, _slug) => {
  // 1. Sanitize
  sanitizeQuery(sql);

  // 2. Grab a dedicated client so we can run in a read-only transaction
  const client = await pool.connect();

  try {
    await client.query('BEGIN READ ONLY');

    const result = await client.query({
      text: sql,
      // Set a per-statement row limit via LIMIT in the query itself
      // but also cap via max_rows at the session level
      rowMode: 'array',
    });

    await client.query('COMMIT');

    const maxRows = parseInt(process.env.MAX_QUERY_ROWS) || 500;
    const rows = result.rows.slice(0, maxRows);
    const columns = result.fields.map((f) => f.name);

    // Convert array rows back to objects for a friendly API response
    const rowObjects = rows.map((row) =>
      Object.fromEntries(columns.map((col, i) => [col, row[i]]))
    );

    return {
      columns,
      rows: rowObjects,
      rowCount: rowObjects.length,
      totalRowCount: result.rowCount,
      truncated: result.rowCount > maxRows,
    };
  } catch (pgErr) {
    await client.query('ROLLBACK').catch(() => {});

    // Re-throw as a QueryError so the controller returns it gracefully
    const err = new Error(pgErr.message);
    err.isQueryError = true;
    err.detail = pgErr.detail || null;
    throw err;
  } finally {
    client.release();
  }
};

/**
 * Returns column definitions and the first 10 rows of a given table.
 * Used by the Sample Data Viewer component.
 *
 * @param {string} tableName
 */
const getTablePreview = async (tableName) => {
  // tableName is validated by express-validator to be a safe identifier
  const columnsResult = await pool.query(
    `SELECT column_name, data_type, character_maximum_length, is_nullable
     FROM information_schema.columns
     WHERE table_name = $1
     AND table_schema = 'public'
     ORDER BY ordinal_position`,
    [tableName]
  );

  const rowsResult = await pool.query(
    `SELECT * FROM ${tableName} LIMIT 10`  // tableName validated above
  );

  return {
    columns: columnsResult.rows,
    rows: rowsResult.rows,
    rowCount: rowsResult.rowCount,
  };
};

module.exports = { runQuery, getTablePreview, sanitizeQuery };
