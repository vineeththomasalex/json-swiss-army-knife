import { useState } from 'react';

export default function ValidateTab() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<{ valid: boolean; message: string } | null>(null);

  const validate = () => {
    if (!input.trim()) {
      setResult({ valid: false, message: 'Input is empty.' });
      return;
    }
    try {
      JSON.parse(input);
      setResult({ valid: true, message: 'Valid JSON ✓' });
    } catch (e) {
      const msg = (e as Error).message;
      // Try to extract position info
      const posMatch = msg.match(/position (\d+)/);
      let detail = msg;
      if (posMatch) {
        const pos = parseInt(posMatch[1]);
        const upToError = input.substring(0, pos);
        const line = (upToError.match(/\n/g) || []).length + 1;
        const lastNewline = upToError.lastIndexOf('\n');
        const col = pos - lastNewline;
        detail = `${msg}\n→ Line ${line}, Column ${col}`;
      }
      setResult({ valid: false, message: detail });
    }
  };

  return (
    <div className="tab-content">
      <div className="tab-description">
        Paste JSON to validate its syntax and see detailed error locations.
      </div>
      <textarea
        className="code-area code-area-full"
        value={input}
        onChange={(e) => { setInput(e.target.value); setResult(null); }}
        placeholder="Paste JSON to validate..."
        spellCheck={false}
      />
      {result && (
        <div className={result.valid ? 'success-box' : 'error-box'}>
          {result.message}
        </div>
      )}
      <div className="button-row">
        <button className="btn" onClick={validate}>Validate</button>
      </div>
    </div>
  );
}
