export type DiffType = 'added' | 'removed' | 'changed' | 'unchanged';

export interface DiffEntry {
  path: string;
  type: DiffType;
  oldValue?: unknown;
  newValue?: unknown;
}

function isObject(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

export function diffJson(
  left: unknown,
  right: unknown,
  path = ''
): DiffEntry[] {
  const results: DiffEntry[] = [];

  if (left === right) {
    results.push({ path: path || '(root)', type: 'unchanged', oldValue: left, newValue: right });
    return results;
  }

  if (isObject(left) && isObject(right)) {
    const allKeys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const key of allKeys) {
      const currentPath = path ? `${path}.${key}` : key;
      if (!(key in left)) {
        results.push({ path: currentPath, type: 'added', newValue: right[key] });
      } else if (!(key in right)) {
        results.push({ path: currentPath, type: 'removed', oldValue: left[key] });
      } else {
        results.push(...diffJson(left[key], right[key], currentPath));
      }
    }
    return results;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    const maxLen = Math.max(left.length, right.length);
    for (let i = 0; i < maxLen; i++) {
      const currentPath = `${path}[${i}]`;
      if (i >= left.length) {
        results.push({ path: currentPath, type: 'added', newValue: right[i] });
      } else if (i >= right.length) {
        results.push({ path: currentPath, type: 'removed', oldValue: left[i] });
      } else {
        results.push(...diffJson(left[i], right[i], currentPath));
      }
    }
    return results;
  }

  results.push({ path: path || '(root)', type: 'changed', oldValue: left, newValue: right });
  return results;
}
