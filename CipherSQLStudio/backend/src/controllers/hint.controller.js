const { validationResult } = require('express-validator');
const hintService = require('../services/hint.service');
const Assignment = require('../models/Assignment');

/**
 * POST /api/hint
 * Sends the question + user's current query to the LLM and
 * returns ONLY a hint – not a complete SQL solution.
 */
const getHint = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { question, userQuery, assignmentSlug } = req.body;

  try {
    // Fetch assignment hints from MongoDB to feed extra context to the LLM
    const assignment = await Assignment.findOne(
      { slug: assignmentSlug, isPublished: true },
      'hints tables category difficulty'
    ).lean();

    const hint = await hintService.generateHint({
      question,
      userQuery: userQuery || '',
      hints: assignment?.hints || [],
      tables: assignment?.tables || [],
      difficulty: assignment?.difficulty || 'medium',
    });

    res.json({ success: true, hint });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHint };
