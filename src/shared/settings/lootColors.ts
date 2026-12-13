/** Settings → Loot: inventory slots coloured by what their item is worth. */

/** One gold range and its colour. No minimum also takes the items without a value. */
export interface LootColorRule {
  id: string;
  /** `#rrggbb`. */
  color: string;
  /** Gold, inclusive; null: no lower end. */
  min: number | null;
  /** Gold, inclusive; null: no upper end. */
  max: number | null;
}

export interface LootColorSettings {
  isOn: boolean;
  /** The first that matches an item colours it. */
  rules: LootColorRule[];
}

export const MAX_LOOT_COLOR_RULES = 12;
export const NEW_LOOT_COLOR = '#e0af68';

/** As Multiview's first rule. */
export const DEFAULT_LOOT_COLORS: LootColorSettings = {
  isOn: true,
  rules: [{ id: 'default', color: '#9ece6a', min: 1000, max: 9999 }],
};

const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

function isGold(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isLimit(value: unknown): value is number | null {
  return value === null || isGold(value);
}

export function isLootColorRule(value: unknown): value is LootColorRule {
  if (typeof value !== 'object' || value === null) return false;

  const { id, color, min, max } = value as Record<string, unknown>;

  return (
    typeof id === 'string' &&
    id.length > 0 &&
    typeof color === 'string' &&
    COLOR_PATTERN.test(color) &&
    isLimit(min) &&
    isLimit(max)
  );
}

export function isLootColorSettings(value: unknown): value is LootColorSettings {
  if (typeof value !== 'object' || value === null) return false;

  const { isOn, rules } = value as Record<string, unknown>;

  return (
    typeof isOn === 'boolean' &&
    Array.isArray(rules) &&
    rules.length <= MAX_LOOT_COLOR_RULES &&
    rules.every(isLootColorRule)
  );
}

/** A wrong switch gets its default; wrong rules are dropped; nothing stored gives the defaults. */
export function sanitizeLootColorSettings(stored: unknown): LootColorSettings {
  if (typeof stored !== 'object' || stored === null) return DEFAULT_LOOT_COLORS;

  const { isOn, rules } = stored as Record<string, unknown>;

  return {
    isOn: typeof isOn === 'boolean' ? isOn : DEFAULT_LOOT_COLORS.isOn,
    rules: Array.isArray(rules)
      ? rules.filter(isLootColorRule).slice(0, MAX_LOOT_COLOR_RULES)
      : DEFAULT_LOOT_COLORS.rules,
  };
}

/** The first rule for this value; an item without one only matches a rule with no minimum. */
export function findLootColorRule(
  rules: readonly LootColorRule[],
  value: number | null,
): LootColorRule | null {
  const rule = rules.find(({ min, max }) =>
    value === null ? min === null : value >= (min ?? 0) && value <= (max ?? Infinity),
  );

  return rule ?? null;
}

const MULTIPLIERS: Record<string, number> = { '': 1, k: 1e3, kk: 1e6, m: 1e6 };

/** "1000", "1 000", "1_000", "1.5k", "2kk", "3m" → whole gold; empty → null; else NaN. */
export function parseGold(text: string): number | null {
  const compact = text
    .trim()
    .toLowerCase()
    .replace(/[\s_,]/g, '');
  if (!compact) return null;

  const match = compact.match(/^(\d+(?:\.\d+)?)(k{0,2}|m)$/);
  if (!match) return Number.NaN;

  const gold = Math.round(Number.parseFloat(match[1]) * MULTIPLIERS[match[2]]);
  return Number.isSafeInteger(gold) ? gold : Number.NaN;
}

/** 12345 → "12 345"; null → "". */
export function formatGold(gold: number | null): string {
  return gold === null ? '' : String(gold).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Codes start with it; another format gets another number. */
const CODE_PREFIX = 'F1';
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]*$/;

/** Unsigned LEB128, by arithmetic: gold can pass 32 bits. */
function writeVarint(bytes: number[], value: number): void {
  let rest = value;
  while (rest >= 0x80) {
    bytes.push((rest % 0x80) | 0x80);
    rest = Math.floor(rest / 0x80);
  }
  bytes.push(rest);
}

function readVarint(bytes: Uint8Array, start: number): { value: number; next: number } | null {
  let value = 0;
  let scale = 1;
  for (let index = start; index < bytes.length; index++) {
    const byte = bytes[index];
    value += (byte & 0x7f) * scale;
    if (!Number.isSafeInteger(value)) return null;
    if (byte < 0x80) return { value, next: index + 1 };
    scale *= 0x80;
  }
  return null;
}

/** An end as stored: 0 for no limit, otherwise the gold plus one. */
const toStored = (limit: number | null): number => (limit === null ? 0 : limit + 1);
const fromStored = (stored: number): number | null => (stored === 0 ? null : stored - 1);

/**
 * The ranges as a short code to share: per range its colour's 3 bytes and both ends as
 * variable-length numbers, in base64url after `F1`. Three ranges make about 35 characters.
 */
export function encodeLootColors(rules: readonly LootColorRule[]): string {
  const bytes: number[] = [];
  for (const { color, min, max } of rules) {
    const rgb = Number.parseInt(color.slice(1), 16);
    bytes.push((rgb >> 16) & 0xff, (rgb >> 8) & 0xff, rgb & 0xff);
    writeVarint(bytes, toStored(min));
    writeVarint(bytes, toStored(max));
  }

  const base64 = btoa(String.fromCharCode(...bytes));
  return CODE_PREFIX + base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The ranges in a code, with new ids; null when it can't be read. */
export function decodeLootColors(code: string): LootColorRule[] | null {
  const compact = code.trim();
  if (!compact.startsWith(CODE_PREFIX)) return null;

  const base64url = compact.slice(CODE_PREFIX.length);
  if (!BASE64URL_PATTERN.test(base64url) || base64url.length % 4 === 1) return null;

  let bytes: Uint8Array;
  try {
    const binary = atob(base64url.replace(/-/g, '+').replace(/_/g, '/'));
    bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    return null;
  }

  const rules: LootColorRule[] = [];
  let index = 0;
  while (index < bytes.length) {
    if (index + 3 > bytes.length || rules.length >= MAX_LOOT_COLOR_RULES) return null;

    const rgb = (bytes[index] << 16) | (bytes[index + 1] << 8) | bytes[index + 2];
    const min = readVarint(bytes, index + 3);
    const max = min && readVarint(bytes, min.next);
    if (!min || !max) return null;

    rules.push({
      id: crypto.randomUUID(),
      color: `#${rgb.toString(16).padStart(6, '0')}`,
      min: fromStored(min.value),
      max: fromStored(max.value),
    });
    index = max.next;
  }

  return rules.every(isLootColorRule) ? rules : null;
}
