import React, { useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';

/**
 * SqlEditor
 *
 * Wraps the Monaco editor with SQL language support and a custom dark theme
 * that matches the CipherSQLStudio palette.
 *
 * Props:
 *  - value        {string}   current SQL text
 *  - onChange     {fn}       called with new string value on every change
 *  - onExecute    {fn}       called when the user clicks "Run Query" or presses Ctrl+Enter
 *  - isLoading    {boolean}  disables the run button while a query is in flight
 */
const SqlEditor = ({ value, onChange, onExecute, isLoading }) => {
  const editorRef = useRef(null);

  // ── Custom theme definition ──────────────────────────────────
  const handleEditorWillMount = (monaco) => {
    monaco.editor.defineTheme('cipher-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword',   foreground: '38bdf8', fontStyle: 'bold' },
        { token: 'string',    foreground: '4ade80' },
        { token: 'number',    foreground: 'fbbf24' },
        { token: 'comment',   foreground: '64748b', fontStyle: 'italic' },
        { token: 'operator',  foreground: 'f1f5f9' },
        { token: 'identifier',foreground: 'e2e8f0' },
      ],
      colors: {
        'editor.background':              '#0f172a',
        'editor.foreground':              '#f1f5f9',
        'editor.lineHighlightBackground': '#1e293b',
        'editor.selectionBackground':     '#334155',
        'editor.inactiveSelectionBackground': '#253045',
        'editorLineNumber.foreground':    '#475569',
        'editorLineNumber.activeForeground': '#94a3b8',
        'editorCursor.foreground':        '#38bdf8',
        'editorWhitespace.foreground':    '#334155',
        'editorIndentGuide.background':   '#334155',
        'editorIndentGuide.activeBackground': '#475569',
        'scrollbarSlider.background':     '#334155',
        'scrollbarSlider.hoverBackground':'#475569',
        'editorWidget.background':        '#1e293b',
        'editorSuggestWidget.background': '#1e293b',
        'editorSuggestWidget.border':     '#334155',
        'editorSuggestWidget.selectedBackground': '#334155',
      },
    });
  };

  // ── Register Ctrl+Enter shortcut to run query ────────────────
  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;

    editor.addAction({
      id: 'execute-query',
      label: 'Execute SQL Query',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => {
        if (onExecute) onExecute();
      },
    });

    // Set focus so users can start typing immediately
    editor.focus();
  };

  const handleChange = useCallback(
    (val) => {
      if (onChange) onChange(val ?? '');
    },
    [onChange]
  );

  const editorOptions = {
    fontSize: 14,
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
    fontLigatures: true,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
    lineNumbers: 'on',
    renderLineHighlight: 'line',
    tabSize: 2,
    insertSpaces: true,
    automaticLayout: true,   // resizes with the container
    padding: { top: 12, bottom: 12 },
    suggest: {
      showKeywords: true,
      showSnippets: true,
    },
    quickSuggestions: {
      other: true,
      strings: false,
      comments: false,
    },
    scrollbar: {
      verticalScrollbarSize: 6,
      horizontalScrollbarSize: 6,
    },
  };

  return (
    <div className="sql-editor">
      {/* ── Header ── */}
      <div className="sql-editor__header">
        <div className="sql-editor__title">
          <span className="sql-editor__title-icon">✏️</span>
          SQL Editor
        </div>
        <span
          className="sql-editor__hint-text"
          title="Keyboard shortcut to run"
        >
          Ctrl + Enter to run
        </span>
      </div>

      {/* ── Monaco instance ── */}
      <div className="sql-editor__monaco-wrapper">
        <Editor
          height="100%"
          defaultLanguage="sql"
          value={value}
          onChange={handleChange}
          theme="cipher-dark"
          beforeMount={handleEditorWillMount}
          onMount={handleEditorDidMount}
          options={editorOptions}
          loading={
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#64748b',
                fontSize: '0.875rem',
                fontFamily: 'monospace',
              }}
            >
              Loading editor…
            </div>
          }
        />
      </div>

      {/* ── Footer / Run button ── */}
      <div className="sql-editor__footer">
        <span className="sql-editor__hint-text">
          Only SELECT queries are permitted.
        </span>

        <button
          className={`sql-editor__run-btn${
            isLoading ? ' sql-editor__run-btn--loading' : ''
          }`}
          onClick={onExecute}
          disabled={isLoading}
          aria-label="Execute SQL query"
        >
          {isLoading ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              Running…
            </>
          ) : (
            <>▶ Run Query</>
          )}
        </button>
      </div>
    </div>
  );
};

export default SqlEditor;
