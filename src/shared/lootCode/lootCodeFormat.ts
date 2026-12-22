import type { DispatchDestination } from '@shared/views/DispatchLoot';

/**
 * The game's loot code, `HL1:` and then base64url of: a byte of flags, the hunt's id when flagged,
 * the number of items, each item (its id as the step from the one before, and a byte saying what
 * it does) and a checksum.
 */
export const LOOT_CODE_VERSION = 1;
export const MAX_LOOT_CODE_ENTRIES = 512;
export const HAS_HUNT_FLAG = 1;
export const NOT_TAKEN_FLAG = 1;
/** By the number an item's byte holds. */
export const CODE_DESTINATIONS: readonly (DispatchDestination | null)[] = [
  null,
  'sell',
  'depot',
  'guild',
];

/** CRC-8 (polynomial 7) of the bytes before the checksum. */
export function checksumLootCode(bytes: readonly number[] | Uint8Array): number {
  let checksum = 0;
  for (const byte of bytes) {
    checksum ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      checksum = checksum & 0x80 ? ((checksum << 1) ^ 0x07) & 0xff : (checksum << 1) & 0xff;
    }
  }

  return checksum;
}
