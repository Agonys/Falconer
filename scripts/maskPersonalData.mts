/**
 * What the message catalog's examples must not show, in case it is ever shared (it's gitignored,
 * the repo is public): character names (yours and everyone else's) and what people wrote. Names are learned
 * from the recordings themselves (`collectPlayerNames`), then replaced wherever they appear, even
 * inside a longer text ("Agonys joined" → "<player> joined").
 */

export const PLAYER = '<player>';
export const ACCOUNT = '<account>';
/** An account's name on the site or a linked service (Twitch): never a character's. */
const ACCOUNT_KEY = /^(login|displayName|username|userName|accountName|email)$/;
/** A character's name: the keys that hold one wherever they are… */
const PLAYER_NAME_KEY =
  /^(player|character|member|owner|buyer|seller|winner|looter|leader|partner|who|from|to|sender|author|speaker|recipient)(Name)?$|^(player|character|member|leader|partner|from|to|owner)Name$/i;
/** …and `name` beside a `vocation`: party and guild members, VIPs, players on screen. */
const PLAYER_MARK_KEY = 'vocation';
/** Free text people wrote or chose: guild names and messages, chat. */
const WRITTEN_KEY = /^(motd|note|body|content)$/;
const WRITTEN_IN = /^(creature-say|chat-|private-|guild-|channel-)/;
const GUILD_KEY = /^(name|text|message|title|description|rankTitles)$/;
const MIN_NAME_LENGTH = 3;

/** Every character name in `value`, at any depth, into `names`. */
export function collectPlayerNames(value: unknown, names: Set<string>): void {
  if (Array.isArray(value)) {
    for (const item of value) collectPlayerNames(item, names);
    return;
  }
  if (value === null || typeof value !== 'object') return;

  const record = value as Record<string, unknown>;
  const name = record.name;
  if (PLAYER_MARK_KEY in record && typeof name === 'string') addName(names, name);

  for (const [key, inner] of Object.entries(record)) {
    if (PLAYER_NAME_KEY.test(key) && typeof inner === 'string') addName(names, inner);
    collectPlayerNames(inner, names);
  }
}

function addName(names: Set<string>, name: string): void {
  if (name.trim().length >= MIN_NAME_LENGTH) names.add(name.trim());
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Replaces names (longest first, whole words) in strings; built once for all the names seen. */
export function createNameMask(names: Set<string>): (text: string) => string {
  if (names.size === 0) return (text) => text;

  const sorted = [...names].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${sorted.join('|')})(?![\\p{L}\\p{N}])`, 'gu');

  return (text) => text.replace(pattern, PLAYER);
}

function written(text: string): string {
  return `<text, ${text.length} chars>`;
}

/** A copy of a message with names and written text replaced. `type` decides what is free text. */
export function maskPersonalData(
  type: string,
  value: unknown,
  maskNames: (text: string) => string,
  key = '',
): unknown {
  if (typeof value === 'string') {
    if (ACCOUNT_KEY.test(key)) return ACCOUNT;
    if (WRITTEN_KEY.test(key)) return written(value);
    if (WRITTEN_IN.test(type) && (key === 'text' || key === 'message')) return written(value);
    if (type.startsWith('guild') && GUILD_KEY.test(key)) return written(value);

    return maskNames(value);
  }
  if (Array.isArray(value))
    return value.map((item) => maskPersonalData(type, item, maskNames, key));
  if (value === null || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value).map(([innerKey, inner]) => [
      innerKey,
      maskPersonalData(type, inner, maskNames, innerKey),
    ]),
  );
}
