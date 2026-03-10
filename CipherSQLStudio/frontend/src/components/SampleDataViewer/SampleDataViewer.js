import React, { useState, useEffect, useCallback } from 'react';
import { fetchTablePreview } from '../../services/assignmentService';

/**
 * SampleDataViewer
 *
 * Shows schema (columns) and a live 10-row preview for each table
 * associated with the assignment.
 *
 * @param {{ tables: TableInfo[] }} props
 */
const SampleDataViewer = ({ tables = [] }) => {
  const [activeTable, setActiveTable] = useState(tables[0]?.tableName ?? '');
  const [view, setView] = useState('schema');   // 'schema' | 'data'
  const [preview, setPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState(null);

  // When switching to the data view (or changing table), fetch live rows
  const loadPreview = useCallback(async (tableName) => {
    if (!tableName) return;
    setLoadingPreview(true);
    setPreviewError(null);
    try {
      const data = await fetchTablePreview(tableName);
      setPreview(data);
    } catch (err) {
      setPreviewError(err.message);
    } finally {
      setLoadingPreview(false);
    }
  }, []);

  useEffect(() => {
    if (view === 'data' && activeTable) {
      loadPreview(activeTable);
    }
  }, [view, activeTable, loadPreview]);

  // Sync first tab when assignment changes
  useEffect(() => {
    if (tables.length > 0) setActiveTable(tables[0].tableName);
  }, [tables]);

  const currentTableMeta = tables.find((t) => t.tableName === activeTable);

  return (
    <div className="sample-data-viewer">
      {/* ── Header ── */}
      <div className="sample-data-viewer__header">
        <span className="sample-data-viewer__title">
          🗃️ Sample Data
        </span>
      </div>

      {/* ── Table tabs ── */}
      {tables.length > 1 && (
        <div className="sample-data-viewer__tabs">
          {tables.map((t) => (
            <button
              key={t.tableName}
              className={`sample-data-viewer__tab${
                activeTable === t.tableName ? ' sample-data-viewer__tab--active' : ''
              }`}
              onClick={() => setActiveTable(t.tableName)}
            >
              {t.tableName}
            </button>
          ))}
        </div>
      )}

      {/* ── View toggle: Schema / Data ── */}
      <div className="sample-data-viewer__view-toggle">
        {['schema', 'data'].map((v) => (
          <button
            key={v}
            className={`sample-data-viewer__view-btn${
              view === v ? ' sample-data-viewer__view-btn--active' : ''
            }`}
            onClick={() => setView(v)}
          >
            {v === 'schema' ? '📐 Schema' : '📊 Data'}
          </button>
        ))}
      </div>

      {/* ── Body ── */}
      <div className="sample-data-viewer__body">
        {view === 'schema' && currentTableMeta ? (
          <div className="sample-data-viewer__schema">
            <table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Type</th>
                  <th>Constraints</th>
                </tr>
              </thead>
              <tbody>
                {currentTableMeta.columns.map((col) => (
                  <tr key={col.column}>
                    <td>{col.column}</td>
                    <td>{col.type}</td>
                    <td>{col.constraints || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {currentTableMeta.description && (
              <p style={{ padding: '8px 12px', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                {currentTableMeta.description}
              </p>
            )}
          </div>
        ) : view === 'data' ? (
          loadingPreview ? (
            <div className="sample-data-viewer__empty">Loading rows…</div>
          ) : previewError ? (
            <div className="sample-data-viewer__empty" style={{ color: 'var(--color-error)' }}>
              {previewError}
            </div>
          ) : preview?.rows?.length > 0 ? (
            <div className="sample-data-viewer__preview">
              <table>
                <thead>
                  <tr>
                    {preview.columns.map((col) => (
                      <th key={col.column_name}>{col.column_name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((row, i) => (
                    <tr key={i}>
                      {preview.columns.map((col) => (
                        <td key={col.column_name}>
                          {row[col.column_name] === null ? (
                            <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                              NULL
                            </span>
                          ) : (
                            String(row[col.column_name])
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="sample-data-viewer__empty">No rows found.</div>
          )
        ) : null}
      </div>
    </div>
  );
};

export default SampleDataViewer;
