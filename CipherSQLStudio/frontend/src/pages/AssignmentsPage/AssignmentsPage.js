import React, { useState, useMemo } from 'react';
import AssignmentCard from '../../components/AssignmentCard/AssignmentCard';
import { SkeletonCard } from '../../components/Loader/Loader';
import { useFetchAssignments } from '../../hooks/useAssignment';

const DIFFICULTIES = ['all', 'easy', 'medium', 'hard'];

const AssignmentsPage = () => {
  const { assignments, loading, error } = useFetchAssignments();
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return assignments;
    return assignments.filter((a) => a.difficulty === activeFilter);
  }, [assignments, activeFilter]);

  return (
    <div className="assignments-page">
      {/* ── Hero ── */}
      <div className="assignments-page__hero">
        <p className="assignments-page__eyebrow">Interactive Learning</p>
        <h1 className="assignments-page__heading">SQL Assignments</h1>
        <p className="assignments-page__subheading">
          Practice writing real SQL queries against live databases.
          Pick an assignment, write your query, and see instant results.
        </p>
      </div>

      {/* ── Filters ── */}
      <div className="assignments-page__filters" role="group" aria-label="Filter by difficulty">
        {DIFFICULTIES.map((d) => (
          <button
            key={d}
            className={`assignments-page__filter-btn${
              activeFilter === d ? ' assignments-page__filter-btn--active' : ''
            }`}
            onClick={() => setActiveFilter(d)}
            aria-pressed={activeFilter === d}
          >
            {d.charAt(0).toUpperCase() + d.slice(1)}
          </button>
        ))}
      </div>

      {/* ── Count ── */}
      {!loading && !error && (
        <p className="assignments-page__stats">
          {filtered.length} assignment{filtered.length !== 1 ? 's' : ''}
          {activeFilter !== 'all' ? ` — ${activeFilter}` : ''}
        </p>
      )}

      {/* ── Error ── */}
      {error && (
        <div className="assignments-page__error" role="alert">
          <span>⛔</span>
          <span>Failed to load assignments: {error}</span>
        </div>
      )}

      {/* ── Grid ── */}
      <div className="assignments-page__grid">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : filtered.map((a) => (
              <AssignmentCard key={a._id} assignment={a} />
            ))}
      </div>
    </div>
  );
};

export default AssignmentsPage;
