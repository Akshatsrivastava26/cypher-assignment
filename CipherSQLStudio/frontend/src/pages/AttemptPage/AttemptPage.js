import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFetchAssignment } from '../../hooks/useAssignment';
import { executeQuery } from '../../services/assignmentService';

import Loader from '../../components/Loader/Loader';
import QuestionPanel from '../../components/QuestionPanel/QuestionPanel';
import SampleDataViewer from '../../components/SampleDataViewer/SampleDataViewer';
import SqlEditor from '../../components/SqlEditor/SqlEditor';
import ResultsPanel from '../../components/ResultsPanel/ResultsPanel';
import HintPanel from '../../components/HintPanel/HintPanel';
import DifficultyBadge from '../../components/DifficultyBadge/DifficultyBadge';

/**
 * AttemptPage
 *
 * The main workspace where users:
 *  1. Read the question (left sidebar)
 *  2. Browse the sample data schema (left sidebar)
 *  3. Write SQL in the Monaco editor (right main area)
 *  4. Execute it and see results (right main area)
 *  5. Request a hint from the LLM (right main area)
 *
 * Layout (desktop ≥ 1024px):
 *   ┌──────────────────┬──────────────────────────────────┐
 *   │  Question panel  │         SQL Editor               │
 *   │  ─────────────── │  ──────────────────────────────  │
 *   │  Sample Data     │         Results Panel            │
 *   │  Viewer          │  ──────────────────────────────  │
 *   │                  │         Hint Panel               │
 *   └──────────────────┴──────────────────────────────────┘
 */
const AttemptPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { assignment, loading, error } = useFetchAssignment(slug);

  const [sql, setSql] = useState('-- Write your SELECT query here\n');
  const [queryResult, setQueryResult] = useState(null);
  const [queryError, setQueryError] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // ── Execute handler ──────────────────────────────────────────
  const handleExecute = async () => {
    if (!sql.trim()) return;

    setIsExecuting(true);
    setQueryResult(null);
    setQueryError(null);

    try {
      const response = await executeQuery(sql, slug);

      if (response.success) {
        setQueryResult(response.data);
      } else {
        // Server returned a user-facing SQL error
        setQueryError(response.error + (response.detail ? `\nDetail: ${response.detail}` : ''));
      }
    } catch (err) {
      setQueryError(err.message);
    } finally {
      setIsExecuting(false);
    }
  };

  // ── Loading state ────────────────────────────────────────────
  if (loading) return <Loader text="Loading assignment…" />;

  if (error) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          gap: '16px',
          color: '#f87171',
          padding: '48px',
        }}
      >
        <span style={{ fontSize: '2rem' }}>⛔</span>
        <p>{error}</p>
        <button
          onClick={() => navigate('/')}
          style={{
            background: '#38bdf8',
            color: '#0f172a',
            border: 'none',
            padding: '8px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          ← Back to Assignments
        </button>
      </div>
    );
  }

  return (
    <div className="attempt-page">
      {/* ── Top bar ── */}
      <div className="attempt-page__topbar">
        <button
          className="attempt-page__back"
          onClick={() => navigate('/')}
          aria-label="Back to assignments list"
        >
          ← Back
        </button>

        <div className="attempt-page__title-group">
          <span className="attempt-page__title">{assignment?.title}</span>
          {assignment && <DifficultyBadge difficulty={assignment.difficulty} />}
        </div>
      </div>

      {/* ── Main body ── */}
      <div className="attempt-page__body">
        {/* ── Left sidebar ── */}
        <aside className="attempt-page__sidebar">
          <QuestionPanel assignment={assignment} />
          <SampleDataViewer tables={assignment?.tables ?? []} />
        </aside>

        {/* ── Right main area ── */}
        <div className="attempt-page__main">
          <div className="attempt-page__editor-area">
            <SqlEditor
              value={sql}
              onChange={setSql}
              onExecute={handleExecute}
              isLoading={isExecuting}
            />
          </div>

          <div className="attempt-page__results-area">
            <ResultsPanel
              result={queryResult}
              error={queryError}
              isLoading={isExecuting}
            />
          </div>

          {assignment && (
            <HintPanel
              question={assignment.description}
              userQuery={sql}
              assignmentSlug={slug}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AttemptPage;
