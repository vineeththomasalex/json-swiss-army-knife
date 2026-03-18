import { useState } from 'react';
import { validateSchema } from '../utils/schemaValidator';
import type { SchemaError } from '../utils/schemaValidator';
import { extractSchema } from '../utils/schemaExtractor';

interface ValidationResult {
  valid: boolean;
  message: string;
  schemaErrors?: SchemaError[];
}

export default function ValidateTab() {
  const [input, setInput] = useState('');
  const [schema, setSchema] = useState('');
  const [result, setResult] = useState<ValidationResult | null>(null);

  const validate = () => {
    if (!input.trim()) {
      setResult({ valid: false, message: 'Input is empty.' });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(input);
    } catch (e) {
      const msg = (e as Error).message;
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
      return;
    }

    // No schema — basic syntax validation only
    if (!schema.trim()) {
      setResult({ valid: true, message: 'Valid JSON ✓' });
      return;
    }

    // Parse schema
    let parsedSchema: Record<string, unknown>;
    try {
      parsedSchema = JSON.parse(schema);
    } catch {
      setResult({ valid: false, message: 'Invalid JSON Schema: the schema itself is not valid JSON.' });
      return;
    }

    // Validate against schema
    const errors = validateSchema(parsed, parsedSchema);
    if (errors.length === 0) {
      setResult({ valid: true, message: 'Valid JSON ✓ — passes schema validation' });
    } else {
      setResult({
        valid: false,
        message: `Schema Validation: ${errors.length} error${errors.length === 1 ? '' : 's'} found`,
        schemaErrors: errors,
      });
    }
  };

  const handleExtractSchema = () => {
    if (!input.trim()) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(input);
    } catch {
      setResult({ valid: false, message: 'Cannot extract schema: input is not valid JSON.' });
      return;
    }
    const generated = extractSchema(parsed);
    setSchema(JSON.stringify(generated, null, 2));
    setResult(null);
  };

  return (
    <div className="tab-content">
      <div className="tab-description">
        Validate JSON syntax, check against a JSON Schema, or extract a schema from your data.
      </div>
      <div className="two-panel">
        <div className="panel">
          <span className="panel-label">JSON Input</span>
          <textarea
            className="code-area"
            value={input}
            onChange={(e) => { setInput(e.target.value); setResult(null); }}
            placeholder="Paste JSON to validate..."
            spellCheck={false}
          />
        </div>
        <div className="panel">
          <span className="panel-label">JSON Schema (optional)</span>
          <textarea
            className="code-area"
            value={schema}
            onChange={(e) => { setSchema(e.target.value); setResult(null); }}
            placeholder={'Paste a JSON Schema here to validate against.\nLeave empty for basic syntax validation.'}
            spellCheck={false}
          />
        </div>
      </div>
      {result && (
        <>
          <div className={result.valid ? 'success-box' : 'error-box'}>
            {result.message}
          </div>
          {result.schemaErrors && result.schemaErrors.length > 0 && (
            <div className="schema-errors">
              {result.schemaErrors.map((err, i) => (
                <div key={i} className="schema-error-item">
                  <span className="schema-error-icon">✗</span>
                  <code className="schema-path">{err.path}</code>
                  <span className="schema-error-msg">— {err.message}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      <div className="button-row">
        <button className="btn" onClick={validate}>Validate</button>
        <button className="btn btn-secondary" onClick={handleExtractSchema} disabled={!input.trim()}>
          Extract Schema
        </button>
      </div>
    </div>
  );
}
