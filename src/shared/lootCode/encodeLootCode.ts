import type { LootCodeEntry } from './LootCodeEntry';
import {
  CODE_DESTINATIONS,
  checksumLootCode,
  HAS_HUNT_FLAG,
  LOOT_CODE_VERSION,
  MAX_LOOT_CODE_ENTRIES,
  NOT_TAKEN_FLAG,
} from './lootCodeFormat';

const MAX_TEXT_BYTES = 255;

function writeNumber(bytes: number[], value: number): void {
  let rest = value;
  while (rest >= 128) {
    bytes.push((rest % 128) | 128);
    rest = Math.floor(rest / 128);
  }
  bytes.push(rest);
}

/** The text the game copies: the hunt's name as a heading, and the code under it. */
export function encodeLootCode(
  entries: readonly LootCodeEntry[],
  hunt: { id: string; name: string },
): string {
  const sorted = [...entries].sort((a, b) => a.itemId - b.itemId).slice(0, MAX_LOOT_CODE_ENTRIES);
  const huntId = new TextEncoder().encode(hunt.id).subarray(0, MAX_TEXT_BYTES);
  const bytes = [HAS_HUNT_FLAG, huntId.length, ...huntId];
  writeNumber(bytes, sorted.length);

  let previousId = 0;
  for (const { itemId, autoLoot, destination } of sorted) {
    writeNumber(bytes, itemId - previousId);
    previousId = itemId;
    bytes.push((autoLoot ? 0 : NOT_TAKEN_FLAG) | (CODE_DESTINATIONS.indexOf(destination) << 1));
  }
  bytes.push(checksumLootCode(bytes));

  const base64 = btoa(String.fromCharCode(...bytes));
  const code = base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

  return `### ${hunt.name}\nHL${LOOT_CODE_VERSION}:${code}`;
}
