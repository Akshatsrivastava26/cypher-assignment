import React from 'react';

/**
 * Loader – full-page centered spinner
 * @param {{ text?: string }} props
 */
const Loader = ({ text = 'Loading...' }) => (
  <div className="loader" role="status" aria-live="polite">
    <div className="loader__spinner" aria-hidden="true" />
    <span className="loader__text">{text}</span>
  </div>
);

/**
 * SkeletonCard – shimmer placeholder for assignment cards
 */
export const SkeletonCard = () => (
  <div className="skeleton-card" aria-hidden="true">
    <div className="skeleton-card__header">
      <div className="skeleton-card__badge" />
      <div className="skeleton-card__category" />
    </div>
    <div className="skeleton-card__title" />
    <div className="skeleton-card__line" />
    <div className="skeleton-card__line" />
  </div>
);

export default Loader;
