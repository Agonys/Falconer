/**
 * One message as a short, readable example for the catalog: JSON-like, but arrays and objects
 * keyed by numbers show their first few entries and say how many more there were, and long
 * strings are cut.
 */

const MAX_ITEMS = 3;
const MAX_STRING = 100;
const MAX_DEPTH = 7;
const NUMERIC_KEY = /^-?\d+$/;
const INLINE_WIDTH = 72;

/** How many filled leaves `value` has (null counts for nothing): the example with the most shows the most. */
export function countLeaves(value: unknown): number {
  if (Array.isArray(value)) return value.reduce<number>((sum, item) => sum + countLeaves(item), 0);
  if (value === null || value === undefined) return 0;
  if (typeof value !== 'object') return 1;

  return Object.values(value).reduce<number>((sum, inner) => sum + countLeaves(inner), 0) + 1;
}

function formatString(text: string): string {
  return JSON.stringify(text.length > MAX_STRING ? `${text.slice(0, MAX_STRING)}…` : text);
}

function formatKey(key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

export function formatExample(value: unknown, indent = '', depth = 0): string {
  if (typeof value === 'string') return formatString(value);
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (depth > MAX_DEPTH) return Array.isArray(value) ? '[…]' : '{…}';

  const inner = `${indent}  `;
  const isArray = Array.isArray(value);
  const entries = isArray ? value.map((item) => ['', item] as const) : Object.entries(value);
  const isRecord = !isArray && entries.every(([key]) => NUMERIC_KEY.test(key));
  const shown = isArray || isRecord ? entries.slice(0, MAX_ITEMS) : entries;
  const more = entries.length - shown.length;

  const parts = shown.map(([key, item]) => {
    const formatted = formatExample(item, inner, depth + 1);
    return isArray ? formatted : `${formatKey(key)}: ${formatted}`;
  });
  if (more > 0) parts.push(`/* …${more} more */`);

  const [open, close] = isArray ? ['[', ']'] : ['{', '}'];
  if (parts.length === 0) return `${open}${close}`;

  const inline = isArray ? `[${parts.join(', ')}]` : `{ ${parts.join(', ')} }`;
  if (inline.length <= INLINE_WIDTH && !inline.includes('\n')) return inline;

  return `${open}\n${parts.map((part) => `${inner}${part},`).join('\n')}\n${indent}${close}`;
}
