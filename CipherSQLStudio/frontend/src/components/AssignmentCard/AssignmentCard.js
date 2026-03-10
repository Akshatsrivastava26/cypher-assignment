import React from 'react';
import { Link } from 'react-router-dom';
import DifficultyBadge from '../DifficultyBadge/DifficultyBadge';

/**
 * AssignmentCard
 *
 * @param {{ assignment: Assignment }} props
 */
const AssignmentCard = ({ assignment }) => {
  const tableNames = assignment.tables?.map((t) => t.tableName) ?? [];

  return (
    <Link
      to={`/assignments/${assignment.slug}`}
      className="assignment-card"
      aria-label={`Attempt assignment: ${assignment.title}`}
    >
      <div className="assignment-card__header">
        <span className="assignment-card__category">
          {assignment.category || 'General'}
        </span>
        <DifficultyBadge difficulty={assignment.difficulty} />
      </div>

      <h3 className="assignment-card__title">{assignment.title}</h3>

      <p className="assignment-card__description">{assignment.description}</p>

      <div className="assignment-card__footer">
        <span className="assignment-card__tables">
          {tableNames.length > 0 ? (
            <>
              Tables:{' '}
              {tableNames.map((t, i) => (
                <React.Fragment key={t}>
                  <span>{t}</span>
                  {i < tableNames.length - 1 ? ', ' : ''}
                </React.Fragment>
              ))}
            </>
          ) : (
            'No tables'
          )}
        </span>
        <span className="assignment-card__arrow" aria-hidden="true">→</span>
      </div>
    </Link>
  );
};

export default AssignmentCard;
