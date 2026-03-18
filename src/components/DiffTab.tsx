import { useState } from 'react';
import { diffJson, type DiffEntry } from '../utils/jsonDiff';

const SAMPLE_LEFT = `{
  "name": "Alice",
  "age": 30,
  "hobbies": ["reading", "coding"]
}`;

const SAMPLE_RIGHT = `{
  "name": "Alice",
  "age": 31,
  "hobbies": ["reading", "gaming"],
  "email": "alice@example.com"
}`;

const colorMap: Record<string, string> = {
  added: '#4ade80',
  removed: '#f87171',
  changed: '#fbbf24',
  unchanged: '#94a3b8',
};

const labelMap: Record<string, string> = {
  added: '+ ADDED',
  removed: '− REMOVED',
  changed: '~ CHANGED',
  unchanged: '= SAME',
};

function formatValue(val: unknown): string {
  if (val === undefined) return 'undefined';
  return JSON.stringify(val, null, 2);
}

export default function DiffTab() {
  const [left, setLeft] = useState(SAMPLE_LEFT);
  const [right, setRight] = useState(SAMPLE_RIGHT);
  const [results, setResults] = useState<DiffEntry[]>([]);
  const [error, setError] = useState('');

  const compare = () => {
    try {
      const l = JSON.parse(left);
      const r = JSON.parse(right);
      const diff = diffJson(l, r);
      setResults(diff.filter((d) => d.type !== 'unchanged'));
      setError('');
    } catch (e) {
      setError((e as Error).message);
      setResults([]);
    }
  };

  return (
    <div className="tab-content">
      <div className="tab-description">
        Compare two JSON objects side by side and see the differences.
      </div>
      <div className="two-panel">
        <div className="panel">
          <label className="panel-label">Left (Original)</label>
          <textarea
            className="code-area"
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            placeholder="Original JSON..."
            spellCheck={false}
          />
        </div>
        <div className="panel">
          <label className="panel-label">Right (Modified)</label>
          <textarea
            className="code-area"
            value={right}
            onChange={(e) => setRight(e.target.value)}
            placeholder="Modified JSON..."
            spellCheck={false}
          />
        </div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="button-row">
        <button className="btn" onClick={compare}>Compare</button>
      </div>
      {results.length > 0 && (
        <div className="diff-results">
          <h3 style={{ margin: '0 0 12px 0', color: '#e2e8f0' }}>
            {results.length} difference{results.length !== 1 ? 's' : ''} found
          </h3>
          {results.map((entry, i) => (
            <div key={i} className="diff-entry" style={{ borderLeftColor: colorMap[entry.type] }}>
              <div className="diff-header">
                <span className="diff-path">{entry.path}</span>
                <span className="diff-badge" style={{ background: colorMap[entry.type] }}>
                  {labelMap[entry.type]}
                </span>
              </div>
              {entry.type === 'changed' && (
                <div className="diff-values">
                  <div className="diff-old">
                    <span className="diff-label">Old:</span>
                    <code>{formatValue(entry.oldValue)}</code>
                  </div>
                  <div className="diff-new">
                    <span className="diff-label">New:</span>
                    <code>{formatValue(entry.newValue)}</code>
                  </div>
                </div>
              )}
              {entry.type === 'added' && (
                <div className="diff-values">
                  <div className="diff-new">
                    <span className="diff-label">Value:</span>
                    <code>{formatValue(entry.newValue)}</code>
                  </div>
                </div>
              )}
              {entry.type === 'removed' && (
                <div className="diff-values">
                  <div className="diff-old">
                    <span className="diff-label">Value:</span>
                    <code>{formatValue(entry.oldValue)}</code>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
