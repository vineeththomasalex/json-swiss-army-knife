import { useState } from 'react';

const SAMPLE = `{
  "name": "JSON Swiss Army Knife",
  "version": 1,
  "features": ["format", "validate", "diff", "convert", "typegen"]
}`;

export default function FormatTab() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const format = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
    } catch (e) {
      setError((e as Error).message);
      setOutput('');
    }
  };

  const minify = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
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
        Paste JSON below to pretty-print or minify it.
      </div>
      <div className="two-panel">
        <div className="panel">
          <label className="panel-label">Input</label>
          <textarea
            className="code-area"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste JSON here..."
            spellCheck={false}
          />
        </div>
        <div className="panel">
          <label className="panel-label">Output</label>
          <textarea
            className="code-area"
            value={output}
            readOnly
            placeholder="Formatted output will appear here..."
          />
        </div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="button-row">
        <button className="btn" onClick={format}>Pretty Print</button>
        <button className="btn" onClick={minify}>Minify</button>
        <button className="btn btn-secondary" onClick={copy} disabled={!output}>
          Copy Output
        </button>
      </div>
    </div>
  );
}
