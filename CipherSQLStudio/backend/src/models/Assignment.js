const mongoose = require('mongoose');

/**
 * TableInfo – describes a single PostgreSQL table that is part of an assignment.
 * Used by the Sample Data Viewer on the frontend.
 */
const TableInfoSchema = new mongoose.Schema(
  {
    tableName: {
      type: String,
      required: true,
      trim: true,
    },
    // Human-readable column definitions shown in the Schema tab
    // e.g. [{ column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' }]
    columns: [
      {
        column: { type: String, required: true },
        type: { type: String, required: true },
        constraints: { type: String, default: '' },
      },
    ],
    // Optional: a short description of this table
    description: { type: String, default: '' },
  },
  { _id: false }
);

/**
 * Assignment – the core document stored in MongoDB.
 *
 * Note: The *actual* data lives in PostgreSQL.  MongoDB only stores metadata,
 * the problem statement, difficulty, and hints for the LLM to reference.
 */
const AssignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Assignment title is required.'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      // e.g. "find-employees-by-department"
    },
    description: {
      type: String,
      required: [true, 'Assignment description is required.'],
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
      default: 'easy',
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      // e.g. "Joins", "Aggregations", "Subqueries", "Window Functions"
    },
    // The PostgreSQL schema/tables this assignment uses
    tables: [TableInfoSchema],
    // Hints used internally by the LLM service (NOT sent directly to client)
    hints: [
      {
        type: String,
        trim: true,
      },
    ],
    // Order of display on the assignment listing page
    order: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for fast listing queries
AssignmentSchema.index({ isPublished: 1, order: 1 });
AssignmentSchema.index({ difficulty: 1 });
AssignmentSchema.index({ slug: 1 }, { unique: true });

module.exports = mongoose.model('Assignment', AssignmentSchema);
