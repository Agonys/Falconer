import type { LootCodeEntry } from './LootCodeEntry';
import {
  CODE_DESTINATIONS,
  checksumLootCode,
  HAS_HUNT_FLAG,
  LOOT_CODE_VERSION,
  MAX_LOOT_CODE_ENTRIES,
  NOT_TAKEN_FLAG,
} from './lootCodeFormat';

export type DecodedLootCode =
  | { entries: LootCodeEntry[]; huntId: string | null }
  | { error: 'not-a-code' | 'newer' | 'damaged' };

const CODE_PATTERN = /HL(\d+):([A-Za-z0-9_-]*)/i;
/** The bits of an item's byte that mean nothing: set in none of the game's codes. */
const UNUSED_BITS = 0xf8;

class ByteReader {
  private at = 0;

  constructor(private readonly bytes: Uint8Array) {}

  get isDone(): boolean {
    return this.at >= this.bytes.length;
  }

  byte(): number {
    const byte = this.bytes[this.at++];
    if (byte === undefined) throw new RangeError('loot code too short');

    return byte;
  }

  number(): number {
    let value = 0;
    for (let scale = 1; scale <= 128 ** 7; scale *= 128) {
      const byte = this.byte();
      value += (byte & 127) * scale;
      if (byte < 128) return value;
    }
    throw new RangeError('loot code number too long');
  }

  text(): string {
    const length = this.byte();
    const bytes = Uint8Array.from({ length }, () => this.byte());

    return new TextDecoder().decode(bytes);
  }
}

function toBytes(base64Url: string): Uint8Array | null {
  if (base64Url.length % 4 === 1) return null;

  const text = atob(base64Url.replaceAll('-', '+').replaceAll('_', '/'));

  return Uint8Array.from(text, (character) => character.charCodeAt(0));
}

function readBody(reader: ByteReader): DecodedLootCode {
  const flags = reader.byte();
  if (flags & ~HAS_HUNT_FLAG) return { error: 'damaged' };

  const huntId = flags & HAS_HUNT_FLAG ? reader.text() : null;
  const count = reader.number();
  if (count > MAX_LOOT_CODE_ENTRIES) return { error: 'damaged' };

  const entries: LootCodeEntry[] = [];
  let itemId = 0;
  for (let index = 0; index < count; index++) {
    const step = reader.number();
    const byte = reader.byte();
    itemId += step;
    if (step === 0 || byte & UNUSED_BITS) return { error: 'damaged' };

    const destination = CODE_DESTINATIONS[(byte >> 1) & 3] ?? null;
    entries.push({ itemId, autoLoot: (byte & NOT_TAKEN_FLAG) === 0, destination });
  }

  return reader.isDone ? { entries, huntId } : { error: 'damaged' };
}

/** A pasted loot code, with or without its heading, also when a chat broke it into lines. */
export function decodeLootCode(pasted: string): DecodedLootCode {
  const joined = pasted
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('###'))
    .join('')
    .replace(/\s+/g, '');
  const match = CODE_PATTERN.exec(joined);
  if (!match) return { error: 'not-a-code' };

  const [, version, body = ''] = match;
  if (Number(version) > LOOT_CODE_VERSION) return { error: 'newer' };

  const bytes = Number(version) === LOOT_CODE_VERSION ? toBytes(body) : null;
  if (!bytes || bytes.length < 3) return { error: 'damaged' };

  const content = bytes.subarray(0, -1);
  if (checksumLootCode(content) !== bytes.at(-1)) return { error: 'damaged' };

  try {
    return readBody(new ByteReader(content));
  } catch (error) {
    if (error instanceof RangeError) return { error: 'damaged' };
    throw error;
  }
}
