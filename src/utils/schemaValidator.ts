export interface SchemaError {
  path: string;
  message: string;
}

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
type Schema = { [key: string]: unknown };

export function validateSchema(data: unknown, schema: Schema): SchemaError[] {
  const errors: SchemaError[] = [];
  const defs = (schema.$defs ?? schema.definitions ?? {}) as Record<string, Schema>;
  doValidate(data, schema, '$', errors, defs);
  return errors;
}

function resolveRef(schema: Schema, defs: Record<string, Schema>): Schema {
  if (typeof schema.$ref !== 'string') return schema;
  const ref = schema.$ref as string;
  // Support #/$defs/Name and #/definitions/Name
  const match = ref.match(/^#\/(?:\$defs|definitions)\/(.+)$/);
  if (match && defs[match[1]]) {
    return resolveRef(defs[match[1]], defs);
  }
  return schema;
}

function jsonType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value; // string, number, boolean, object
}

function doValidate(
  data: unknown,
  rawSchema: Schema,
  path: string,
  errors: SchemaError[],
  defs: Record<string, Schema>,
): void {
  const schema = resolveRef(rawSchema, defs);

  // --- oneOf ---
  if (Array.isArray(schema.oneOf)) {
    const matching = (schema.oneOf as Schema[]).filter((s) => {
      const sub: SchemaError[] = [];
      doValidate(data, s, path, sub, defs);
      return sub.length === 0;
    });
    if (matching.length !== 1) {
      errors.push({
        path,
        message: matching.length === 0
          ? `Value does not match any of the oneOf schemas`
          : `Value matches ${matching.length} of the oneOf schemas (must match exactly one)`,
      });
    }
    return;
  }

  // --- anyOf ---
  if (Array.isArray(schema.anyOf)) {
    const matchesAny = (schema.anyOf as Schema[]).some((s) => {
      const sub: SchemaError[] = [];
      doValidate(data, s, path, sub, defs);
      return sub.length === 0;
    });
    if (!matchesAny) {
      errors.push({ path, message: `Value does not match any of the anyOf schemas` });
    }
    return;
  }

  // --- type ---
  if (schema.type !== undefined) {
    const types = Array.isArray(schema.type) ? schema.type as string[] : [schema.type as string];
    const actual = jsonType(data);
    const typeOk = types.some((t) => {
      if (t === 'integer') return typeof data === 'number' && Number.isInteger(data);
      return actual === t;
    });
    if (!typeOk) {
      const expected = types.length === 1 ? `"${types[0]}"` : `one of [${types.map(t => `"${t}"`).join(', ')}]`;
      errors.push({ path, message: `Expected type ${expected}, got "${actual}"` });
      return; // type mismatch — skip deeper checks
    }
  }

  // --- enum ---
  if (Array.isArray(schema.enum)) {
    const enumVals = schema.enum as JsonValue[];
    if (!enumVals.some((v) => JSON.stringify(v) === JSON.stringify(data))) {
      errors.push({
        path,
        message: `Value ${JSON.stringify(data)} is not one of the allowed enum values: ${JSON.stringify(enumVals)}`,
      });
    }
  }

  // --- string constraints ---
  if (typeof data === 'string') {
    if (typeof schema.minLength === 'number' && data.length < schema.minLength) {
      errors.push({ path, message: `String length ${data.length} is less than minLength ${schema.minLength}` });
    }
    if (typeof schema.maxLength === 'number' && data.length > schema.maxLength) {
      errors.push({ path, message: `String length ${data.length} exceeds maxLength ${schema.maxLength}` });
    }
    if (typeof schema.pattern === 'string') {
      const re = new RegExp(schema.pattern as string);
      if (!re.test(data)) {
        errors.push({ path, message: `String does not match pattern "${schema.pattern}"` });
      }
    }
  }

  // --- number constraints ---
  if (typeof data === 'number') {
    if (typeof schema.minimum === 'number' && data < schema.minimum) {
      errors.push({ path, message: `Value ${data} is less than minimum ${schema.minimum}` });
    }
    if (typeof schema.maximum === 'number' && data > schema.maximum) {
      errors.push({ path, message: `Value ${data} exceeds maximum ${schema.maximum}` });
    }
  }

  // --- array constraints ---
  if (Array.isArray(data)) {
    if (typeof schema.minItems === 'number' && data.length < schema.minItems) {
      errors.push({ path, message: `Array has ${data.length} items, minimum is ${schema.minItems}` });
    }
    if (typeof schema.maxItems === 'number' && data.length > schema.maxItems) {
      errors.push({ path, message: `Array has ${data.length} items, maximum is ${schema.maxItems}` });
    }
    if (schema.items && typeof schema.items === 'object') {
      data.forEach((item, i) => {
        doValidate(item, schema.items as Schema, `${path}[${i}]`, errors, defs);
      });
    }
  }

  // --- object constraints ---
  if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;

    // required
    if (Array.isArray(schema.required)) {
      for (const key of schema.required as string[]) {
        if (!(key in obj)) {
          errors.push({ path, message: `Missing required property "${key}"` });
        }
      }
    }

    // properties
    if (schema.properties && typeof schema.properties === 'object') {
      const props = schema.properties as Record<string, Schema>;
      for (const key of Object.keys(props)) {
        if (key in obj) {
          doValidate(obj[key], props[key], `${path}.${key}`, errors, defs);
        }
      }
    }

    // additionalProperties
    if (schema.additionalProperties !== undefined && schema.properties) {
      const allowed = new Set(Object.keys(schema.properties as object));
      for (const key of Object.keys(obj)) {
        if (!allowed.has(key)) {
          if (schema.additionalProperties === false) {
            errors.push({ path, message: `Additional property "${key}" is not allowed` });
          } else if (typeof schema.additionalProperties === 'object') {
            doValidate(obj[key], schema.additionalProperties as Schema, `${path}.${key}`, errors, defs);
          }
        }
      }
    }
  }
}
