import React from 'react';
import DifficultyBadge from '../DifficultyBadge/DifficultyBadge';

/**
 * QuestionPanel
 * Displays the assignment title, difficulty, and full description.
 *
 * @param {{ assignment: Assignment }} props
 */
const QuestionPanel = ({ assignment }) => {
  if (!assignment) return null;

  return (
    <div className="attempt-page__question-panel">
      <div className="attempt-page__question-label">
        📋 Assignment
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
          {assignment.title}
        </h2>
        <DifficultyBadge difficulty={assignment.difficulty} />
      </div>

      <p className="attempt-page__question-text">{assignment.description}</p>
    </div>
  );
};

export default QuestionPanel;
