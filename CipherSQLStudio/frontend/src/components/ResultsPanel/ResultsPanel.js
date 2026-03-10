import React from 'react';

/**
 * ResultsPanel
 *
 * Renders query results in a scrollable table, or an error message
 * if the query failed.
 *
 * Props:
 *  - result     { columns, rows, rowCount, truncated } | null
 *  - error      string | null  – SQL / network error message
 *  - isLoading  boolean
 */
const ResultsPanel = ({ result, error, isLoading }) => {
  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="results-panel__placeholder">
          <span className="results-panel__placeholder-icon" aria-hidden="true">⏳</span>
          <span>Executing query…</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="results-panel__error">
          <div className="results-panel__error-label">⛔ Error</div>
          {error}
        </div>
      );
    }

    if (!result) {
      return (
        <div className="results-panel__placeholder">
          <span className="results-panel__placeholder-icon" aria-hidden="true">▶</span>
          <span>Run a query to see results here.</span>
        </div>
      );
    }

    if (result.rows.length === 0) {
      return (
        <div className="results-panel__placeholder">
          <span className="results-panel__placeholder-icon" aria-hidden="true">🔍</span>
          <span>Query returned 0 rows.</span>
        </div>
      );
    }

    return (
      <div className="results-panel__table-wrap">
        <table className="results-panel__table">
          <thead>
            <tr>
              {result.columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row, i) => (
              <tr key={i}>
                {result.columns.map((col) => (
                  <td
                    key={col}
                    data-null={row[col] === null ? 'true' : undefined}
                  >
                    {row[col] === null ? 'NULL' : String(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="results-panel">
      {/* ── Header ── */}
      <div className="results-panel__header">
        <span className="results-panel__title">
          📊 Results
        </span>
        {result && (
          <span className="results-panel__meta">
            {result.rowCount} row{result.rowCount !== 1 ? 's' : ''}
            {result.truncated && ` (truncated)`}
          </span>
        )}
      </div>

      {/* ── Body ── */}
      <div className="results-panel__body">
        {renderBody()}
      </div>

      {/* ── Footer ── */}
      {result?.truncated && (
        <div className="results-panel__footer">
          <span className="results-panel__truncation-warning">
            ⚠️ Results truncated to {result.rowCount} rows.
          </span>
        </div>
      )}
    </div>
  );
};

export default ResultsPanel;
