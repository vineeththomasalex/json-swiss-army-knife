function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function sanitizeKey(key: string): string {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `"${key}"`;
}

function inferType(
  value: unknown,
  name: string,
  interfaces: Map<string, string>
): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';

  switch (typeof value) {
    case 'string':
      return 'string';
    case 'number':
      return 'number';
    case 'boolean':
      return 'boolean';
    default:
      break;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return 'unknown[]';
    const itemTypes = new Set(
      value.map((item) => inferType(item, `${name}Item`, interfaces))
    );
    if (itemTypes.size === 1) {
      return `${[...itemTypes][0]}[]`;
    }
    return `(${[...itemTypes].join(' | ')})[]`;
  }

  if (typeof value === 'object') {
    const interfaceName = capitalize(name);
    generateInterface(value as Record<string, unknown>, interfaceName, interfaces);
    return interfaceName;
  }

  return 'unknown';
}

function generateInterface(
  obj: Record<string, unknown>,
  name: string,
  interfaces: Map<string, string>
): void {
  const lines: string[] = [];
  lines.push(`export interface ${name} {`);

  for (const [key, value] of Object.entries(obj)) {
    const type = inferType(value, key, interfaces);
    lines.push(`  ${sanitizeKey(key)}: ${type};`);
  }

  lines.push('}');
  interfaces.set(name, lines.join('\n'));
}

export function generateTypeScript(json: unknown, rootName = 'Root'): string {
  const interfaces = new Map<string, string>();

  if (Array.isArray(json)) {
    if (json.length > 0 && typeof json[0] === 'object' && json[0] !== null) {
      // Merge all objects in the array to capture all possible keys
      const merged: Record<string, unknown> = {};
      for (const item of json) {
        if (typeof item === 'object' && item !== null) {
          Object.assign(merged, item);
        }
      }
      generateInterface(merged, rootName, interfaces);
      return (
        [...interfaces.values()].join('\n\n') +
        `\n\nexport type ${rootName}Array = ${rootName}[];`
      );
    }
    const itemType = inferType(json[0], rootName, interfaces);
    return `export type ${rootName}Array = ${itemType}[];`;
  }

  if (typeof json === 'object' && json !== null) {
    generateInterface(json as Record<string, unknown>, rootName, interfaces);
    return [...interfaces.values()].join('\n\n');
  }

  return `export type ${rootName} = ${typeof json};`;
}
