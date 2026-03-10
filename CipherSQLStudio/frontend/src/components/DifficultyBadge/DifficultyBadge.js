import React from 'react';

/**
 * DifficultyBadge
 * @param {{ difficulty: 'easy' | 'medium' | 'hard' }} props
 */
const DifficultyBadge = ({ difficulty }) => {
  const level = (difficulty || 'easy').toLowerCase();

  return (
    <span className={`difficulty-badge difficulty-badge--${level}`}>
      {level}
    </span>
  );
};

export default DifficultyBadge;
