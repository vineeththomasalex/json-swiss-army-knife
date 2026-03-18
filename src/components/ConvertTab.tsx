import { useState } from 'react';
import yaml from 'js-yaml';
import { jsonToCSV, csvToJSON } from '../utils/csvConverter';

type Format = 'json' | 'yaml' | 'csv';

export default function ConvertTab() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [from, setFrom] = useState<Format>('json');
  const [to, setTo] = useState<Format>('yaml');
  const [error, setError] = useState('');

  const convert = () => {
    if (!input.trim()) {
      setError('Input is empty.');
      setOutput('');
      return;
    }

    try {
      let data: unknown;

      // Parse input
      switch (from) {
        case 'json':
          data = JSON.parse(input);
          break;
        case 'yaml':
          data = yaml.load(input);
          break;
        case 'csv':
          data = csvToJSON(input);
          break;
      }

      // Serialize output
      let result: string;
      switch (to) {
        case 'json':
          result = JSON.stringify(data, null, 2);
          break;
        case 'yaml':
          result = yaml.dump(data, { indent: 2, lineWidth: -1 });
          break;
        case 'csv':
          result = jsonToCSV(data);
          break;
        default:
          result = '';
      }

      setOutput(result);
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
        Convert between JSON, YAML, and CSV formats.
      </div>
      <div className="format-selector">
        <div className="format-group">
          <label className="panel-label">From</label>
          <div className="format-buttons">
            {(['json', 'yaml', 'csv'] as Format[]).map((f) => (
              <button
                key={f}
                className={`btn btn-sm ${from === f ? '' : 'btn-secondary'}`}
                onClick={() => setFrom(f)}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <span className="arrow">→</span>
        <div className="format-group">
          <label className="panel-label">To</label>
          <div className="format-buttons">
            {(['json', 'yaml', 'csv'] as Format[]).map((f) => (
              <button
                key={f}
                className={`btn btn-sm ${to === f ? '' : 'btn-secondary'}`}
                onClick={() => setTo(f)}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="two-panel">
        <div className="panel">
          <label className="panel-label">Input ({from.toUpperCase()})</label>
          <textarea
            className="code-area"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Paste ${from.toUpperCase()} here...`}
            spellCheck={false}
          />
        </div>
        <div className="panel">
          <label className="panel-label">Output ({to.toUpperCase()})</label>
          <textarea
            className="code-area"
            value={output}
            readOnly
            placeholder="Converted output will appear here..."
          />
        </div>
      </div>
      {error && <div className="error-box">{error}</div>}
      <div className="button-row">
        <button className="btn" onClick={convert}>Convert</button>
        <button className="btn btn-secondary" onClick={copy} disabled={!output}>
          Copy Output
        </button>
      </div>
    </div>
  );
}
