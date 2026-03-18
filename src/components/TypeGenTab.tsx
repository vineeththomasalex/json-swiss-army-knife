import { useState } from 'react';
import { generateTypeScript } from '../utils/typeGenerator';

const SAMPLE = `{
  "id": 1,
  "name": "Alice",
  "email": "alice@example.com",
  "isActive": true,
  "address": {
    "street": "123 Main St",
    "city": "Springfield",
    "zip": "62704"
  },
  "tags": ["admin", "user"]
}`;

export default function TypeGenTab() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState('');
  const [rootName, setRootName] = useState('Root');
  const [error, setError] = useState('');

  const generate = () => {
    try {
      const parsed = JSON.parse(input);
      const ts = generateTypeScript(parsed, rootName || 'Root');
      setOutput(ts);
      setError('');
    } catch (e) {
      setError((e as Error).message);
      setOutput('');
    }
  };

  const copy = () => {
    if (output) navigator.clipboard.writeText(output);
  };

  return (
    <div className="tab-content">
      <div className="tab-description">
        Generate TypeScript interfaces from JSON data.
      </div>
      <div className="inline-field">
        <label className="panel-label">Root Interface Name</label>
        <input
          className="text-input"
          type="text"
          value={rootName}
          onChange={(e) => setRootName(e.target.value)}
          placeholder="Root"
        />
      </div>
      <div className="two-panel">
        <div className="panel">
          <label className="panel-label">JSON Input</label>
          <textarea
            className="code-area"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste JSON here..."
            spellCheck={false}
          />
        </div>
        <div className="panel">
          <label className="panel-label">TypeScript Output</label>
          <textarea
            className="code-area"
            value={output}
            readOnly
            placeholder="Generated TypeScript will appear here..."
          />
        </div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="button-row">
        <button className="btn" onClick={generate}>Generate</button>
        <button className="btn btn-secondary" onClick={copy} disabled={!output}>
          Copy Output
        </button>
      </div>
    </div>
  );
}
