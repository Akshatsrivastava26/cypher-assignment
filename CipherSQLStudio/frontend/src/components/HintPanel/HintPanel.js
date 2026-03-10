import React, { useState } from 'react';
import { fetchHint } from '../../services/assignmentService';

/**
 * HintPanel
 *
 * Collapsible panel that requests a single LLM-generated hint.
 * The hint is purposely limited to a conceptual nudge — the backend
 * prompt engineering prevents full SQL solutions from being returned.
 *
 * Props:
 *  - question        {string}  – the assignment description
 *  - userQuery       {string}  – what the user has typed so far
 *  - assignmentSlug  {string}  – used by the backend to load extra context
 */
const HintPanel = ({ question, userQuery, assignmentSlug }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hint, setHint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleToggle = async () => {
    // Open panel and fetch hint if not already loaded
    if (!isOpen && !hint) {
      setIsOpen(true);
      setLoading(true);
      setError(null);

      try {
        const hintText = await fetchHint({ question, userQuery, assignmentSlug });
        setHint(hintText);
      } catch (err) {
        setError(err.message || 'Failed to load hint. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      setIsOpen((prev) => !prev);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    setHint(null);

    try {
      const hintText = await fetchHint({ question, userQuery, assignmentSlug });
      setHint(hintText);
    } catch (err) {
      setError(err.message || 'Failed to load hint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hint-panel">
      {/* ── Toggle button ── */}
      <button
        className="hint-panel__trigger"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls="hint-body"
      >
        <span className="hint-panel__trigger-left">
          <span className="hint-panel__trigger-icon" aria-hidden="true">💡</span>
          Get a Hint
        </span>
        <span
          className={`hint-panel__trigger-arrow${
            isOpen ? ' hint-panel__trigger-arrow--open' : ''
          }`}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      {/* ── Expandable body ── */}
      {isOpen && (
        <div id="hint-body" className="hint-panel__body">
          {loading && (
            <div className="hint-panel__loading">
              <div className="hint-panel__spinner" aria-hidden="true" />
              <span>Generating hint…</span>
            </div>
          )}

          {error && !loading && (
            <p className="hint-panel__error">⛔ {error}</p>
          )}

          {hint && !loading && (
            <>
              <p className="hint-panel__text">{hint}</p>
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  onClick={handleRefresh}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    color: 'var(--color-text-muted)',
                    padding: '4px 8px',
                  }}
                  title="Get a different hint based on your current query"
                >
                  🔄 Refresh hint
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {isOpen && (
        <div className="hint-panel__footer">
          Hints are intentionally vague to encourage independent problem-solving.
        </div>
      )}
    </div>
  );
};

export default HintPanel;
