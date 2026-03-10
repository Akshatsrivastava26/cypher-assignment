const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const hintController = require('../controllers/hint.controller');

// POST /api/hint
router.post(
  '/',
  [
    body('question')
      .isString()
      .notEmpty()
      .withMessage('question is required.')
      .isLength({ max: 2000 }),
    body('userQuery')
      .isString()
      .withMessage('userQuery must be a string.')
      .isLength({ max: 5000 }),
    body('assignmentSlug')
      .isString()
      .notEmpty()
      .withMessage('assignmentSlug is required.'),
  ],
  hintController.getHint
);

module.exports = router;
