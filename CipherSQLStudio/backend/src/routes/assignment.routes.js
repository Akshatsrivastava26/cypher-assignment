const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignment.controller');

// GET /api/assignments          → list all published assignments
router.get('/', assignmentController.listAssignments);

// GET /api/assignments/:slug    → get single assignment by slug
router.get('/:slug', assignmentController.getAssignment);

module.exports = router;
