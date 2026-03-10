const Assignment = require('../models/Assignment');

/**
 * GET /api/assignments
 * Returns all published assignments ordered by `order` field.
 * Sensitive fields (hints) are excluded.
 */
const listAssignments = async (req, res, next) => {
  try {
    const assignments = await Assignment.find(
      { isPublished: true },
      '-hints -__v'         // exclude hints & version key
    )
      .sort({ order: 1, createdAt: 1 })
      .lean();

    res.json({ success: true, data: assignments });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/assignments/:slug
 * Returns a single assignment by slug.
 * Excludes the internal hints array.
 */
const getAssignment = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const assignment = await Assignment.findOne(
      { slug, isPublished: true },
      '-hints -__v'
    ).lean();

    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found.' });
    }

    res.json({ success: true, data: assignment });
  } catch (err) {
    next(err);
  }
};

module.exports = { listAssignments, getAssignment };
