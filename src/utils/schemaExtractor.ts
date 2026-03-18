type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export function extractSchema(json: unknown): object {
  const inner = inferSchema(json);
  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    ...inner,
  };
}

function inferSchema(value: unknown): object {
  if (value === null) return { type: 'null' };

  switch (typeof value) {
    case 'string':
      return { type: 'string' };
    case 'boolean':
      return { type: 'boolean' };
    case 'number':
      return Number.isInteger(value) ? { type: 'integer' } : { type: 'number' };
  }

  if (Array.isArray(value)) {
    return inferArraySchema(value);
  }

  if (typeof value === 'object') {
    return inferObjectSchema(value as Record<string, unknown>);
  }

  return {};
}

function inferArraySchema(arr: unknown[]): object {
  if (arr.length === 0) {
    return { type: 'array', items: {} };
  }

  const itemSchemas = arr.map(inferSchema);
  const merged = mergeSchemas(itemSchemas);

  return {
    type: 'array',
    items: merged,
  };
}

function inferObjectSchema(obj: Record<string, unknown>): object {
  const properties: Record<string, object> = {};
  const required: string[] = [];

  for (const [key, val] of Object.entries(obj)) {
    properties[key] = inferSchema(val);
    required.push(key);
  }

  return {
    type: 'object',
    properties,
    required,
  };
}

function mergeSchemas(schemas: object[]): object {
  if (schemas.length === 0) return {};
  if (schemas.length === 1) return schemas[0];

  // Group by type
  const byType = new Map<string, object[]>();
  for (const s of schemas) {
    const t = (s as { type?: string }).type ?? 'unknown';
    if (!byType.has(t)) byType.set(t, []);
    byType.get(t)!.push(s);
  }

  // All same simple type
  if (byType.size === 1) {
    const [type, group] = [...byType.entries()][0];
    if (type === 'object') return mergeObjectSchemas(group);
    if (type === 'array') return mergeArraySchemas(group);
    return group[0];
  }

  // Mixed types — use anyOf with deduplicated schemas
  const unique = deduplicateSchemas(schemas);
  if (unique.length === 1) return unique[0];
  return { anyOf: unique };
}

function mergeObjectSchemas(schemas: object[]): object {
  // Merge properties: union of all keys, schemas merged per key
  const allKeys = new Set<string>();
  const keySchemas = new Map<string, object[]>();
  const keyCounts = new Map<string, number>();

  for (const s of schemas) {
    const props = (s as { properties?: Record<string, object> }).properties ?? {};
    for (const [k, v] of Object.entries(props)) {
      allKeys.add(k);
      if (!keySchemas.has(k)) keySchemas.set(k, []);
      keySchemas.get(k)!.push(v);
      keyCounts.set(k, (keyCounts.get(k) ?? 0) + 1);
    }
  }

  const properties: Record<string, object> = {};
  const required: string[] = [];

  for (const key of allKeys) {
    properties[key] = mergeSchemas(keySchemas.get(key)!);
    // Only required if present in every schema
    if (keyCounts.get(key) === schemas.length) {
      required.push(key);
    }
  }

  const result: { type: string; properties: Record<string, object>; required?: string[] } = {
    type: 'object',
    properties,
  };
  if (required.length > 0) result.required = required;
  return result;
}

function mergeArraySchemas(schemas: object[]): object {
  const itemSchemas = schemas
    .map((s) => (s as { items?: object }).items)
    .filter((s): s is object => s !== undefined && Object.keys(s).length > 0);

  if (itemSchemas.length === 0) return { type: 'array', items: {} };
  return { type: 'array', items: mergeSchemas(itemSchemas) };
}

function deduplicateSchemas(schemas: object[]): object[] {
  const seen = new Set<string>();
  const result: object[] = [];
  for (const s of schemas) {
    const key = JSON.stringify(s);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(s);
    }
  }
  return result;
}
