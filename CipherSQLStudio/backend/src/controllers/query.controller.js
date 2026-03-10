const { validationResult } = require('express-validator');
const queryService = require('../services/query.service');

/**
 * POST /api/query/execute
 * Receives a SQL string from the client, sanitizes it, executes
 * it against PostgreSQL and returns results or error details.
 */
const executeQuery = async (req, res, next) => {
  // Validate request body
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { sql, assignmentSlug } = req.body;

  try {
    const result = await queryService.runQuery(sql, assignmentSlug);
    res.json({ success: true, data: result });
  } catch (err) {
    // Query execution errors are user-facing (syntax / logic errors)
    // We return 200 with success:false so the UI can display them in the results panel
    if (err.isQueryError) {
      return res.json({ success: false, error: err.message, detail: err.detail });
    }
    next(err);
  }
};

/**
 * POST /api/query/schema
 * Returns column info + first 10 rows for a given table name.
 */
const getTablePreview = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { tableName } = req.body;

  try {
    const preview = await queryService.getTablePreview(tableName);
    res.json({ success: true, data: preview });
  } catch (err) {
    next(err);
  }
};

module.exports = { executeQuery, getTablePreview };
