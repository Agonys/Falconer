/**
 * The shape of many JSON values merged into one, and written as a TypeScript-like type: what
 * `pnpm message-catalog` shows for each game message. Only types are kept, never values, except
 * short identifier-like strings that repeat (`"aggressive" | "defensive"`), so the catalog holds
 * no account data.
 */

type Kind = 'string' | 'number' | 'boolean' | 'null' | 'array' | 'object' | 'record';

export interface Shape {
  seen: number;
  kinds: Set<Kind>;
  /** Distinct strings, until there are too many to be an enumeration. */
  strings: Map<string, number> | null;
  /** Every element of every array. */
  items: Shape | null;
  /** Objects with named keys: each field and in how many of them it was. */
  fields: Map<string, Shape>;
  objects: number;
  /** Objects keyed by numbers (item ids, creature ids…): every value. */
  values: Shape | null;
}

const MAX_ENUM_VALUES = 8;
const MIN_SEEN_FOR_ENUM = 3;
/** `aggressive`, `keep-distance`, `follow_party_leader`, `onCapacityFull`: no spaces, no capitals first. */
const IDENTIFIER = /^[a-z][a-zA-Z0-9]*(?:[-_:][a-zA-Z0-9]+)*$/;
/** Fields that hold what people wrote or named: never listed, whatever they look like. */
const FREE_TEXT_KEY =
  /name|text|message|title|description|label|note|body|content|guild|nick|author|sender|recipient|redacted/i;
const NUMERIC_KEY = /^-?\d+$/;
const MAX_DEPTH = 8;
const INLINE_WIDTH = 72;

export function createShape(): Shape {
  return {
    seen: 0,
    kinds: new Set(),
    strings: new Map(),
    items: null,
    fields: new Map(),
    objects: 0,
    values: null,
  };
}

/** Adds one value to `shape`. */
export function addValue(shape: Shape, value: unknown): void {
  shape.seen += 1;

  if (value === null || value === undefined) {
    shape.kinds.add('null');
  } else if (typeof value === 'string') {
    shape.kinds.add('string');
    addString(shape, value);
  } else if (typeof value === 'number') {
    shape.kinds.add('number');
  } else if (typeof value === 'boolean') {
    shape.kinds.add('boolean');
  } else if (Array.isArray(value)) {
    shape.kinds.add('array');
    shape.items ??= createShape();
    for (const item of value) addValue(shape.items, item);
  } else if (typeof value === 'object') {
    addObject(shape, value as Record<string, unknown>);
  }
}

function addString(shape: Shape, value: string): void {
  if (!shape.strings) return;

  shape.strings.set(value, (shape.strings.get(value) ?? 0) + 1);
  if (shape.strings.size > MAX_ENUM_VALUES) shape.strings = null;
}

function addObject(shape: Shape, value: Record<string, unknown>): void {
  const keys = Object.keys(value);

  if (keys.length > 0 && keys.every((key) => NUMERIC_KEY.test(key))) {
    shape.kinds.add('record');
    shape.values ??= createShape();
    for (const key of keys) addValue(shape.values, value[key]);
    return;
  }

  shape.kinds.add('object');
  shape.objects += 1;
  for (const key of keys) {
    let field = shape.fields.get(key);
    if (!field) {
      field = createShape();
      shape.fields.set(key, field);
    }
    addValue(field, value[key]);
  }
}

/** The strings worth listing: few, repeated and identifier-like, under a field that isn't free text. */
function listedStrings(shape: Shape, key: string): string[] | null {
  if (!shape.strings || shape.strings.size === 0 || FREE_TEXT_KEY.test(key)) return null;

  const count = [...shape.strings.values()].reduce((sum, seen) => sum + seen, 0);
  if (count < MIN_SEEN_FOR_ENUM || count <= shape.strings.size) return null;

  const strings = [...shape.strings.keys()].sort();

  return strings.every((value) => IDENTIFIER.test(value)) ? strings : null;
}

/** `shape` as a TypeScript-like type, indented by `indent`. */
export function describeShape(shape: Shape, key = '', indent = '', depth = 0): string {
  if (depth > MAX_DEPTH) return '…';

  const parts: string[] = [];

  for (const kind of shape.kinds) {
    if (kind === 'string') {
      const strings = listedStrings(shape, key);
      parts.push(strings ? strings.map((value) => JSON.stringify(value)).join(' | ') : 'string');
    } else if (kind === 'array') {
      const items = shape.items?.seen
        ? describeShape(shape.items, key, indent, depth + 1)
        : 'unknown';
      parts.push(/[|\s]/.test(items) && !items.startsWith('{') ? `(${items})[]` : `${items}[]`);
    } else if (kind === 'record') {
      const values = shape.values ? describeShape(shape.values, key, indent, depth + 1) : 'unknown';
      parts.push(`Record<id, ${values}>`);
    } else if (kind === 'object') {
      parts.push(describeObject(shape, indent, depth));
    } else {
      parts.push(kind);
    }
  }

  // `null` last: `string | null` reads better than `null | string`.
  return parts.sort((a, b) => Number(a === 'null') - Number(b === 'null')).join(' | ') || 'unknown';
}

function describeObject(shape: Shape, indent: string, depth: number): string {
  if (shape.fields.size === 0) return '{}';

  const inner = `${indent}  `;
  const fields = [...shape.fields.entries()].map(([name, field]) => {
    const optional = field.seen < shape.objects ? '?' : '';
    const safeName = /^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name);

    return `${safeName}${optional}: ${describeShape(field, name, inner, depth + 1)}`;
  });

  const inline = `{ ${fields.join('; ')} }`;
  if (inline.length <= INLINE_WIDTH && !inline.includes('\n')) return inline;

  return `{\n${fields.map((field) => `${inner}${field};`).join('\n')}\n${indent}}`;
}
