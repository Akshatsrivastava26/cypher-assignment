const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const queryController = require('../controllers/query.controller');

// POST /api/query/execute
router.post(
  '/execute',
  [
    body('sql')
      .isString()
      .withMessage('sql must be a string.')
      .notEmpty()
      .withMessage('sql query cannot be empty.')
      .isLength({ max: 5000 })
      .withMessage('sql query is too long (max 5000 chars).'),
    body('assignmentSlug')
      .isString()
      .withMessage('assignmentSlug must be a string.')
      .notEmpty()
      .withMessage('assignmentSlug is required.'),
  ],
  queryController.executeQuery
);

// POST /api/query/schema  → fetch live table schema & sample rows
router.post(
  '/schema',
  [
    body('tableName')
      .isString()
      .matches(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
      .withMessage('Invalid table name.'),
  ],
  queryController.getTablePreview
);

module.exports = router;
