import { toImbuements } from '@core/messages/toImbuements';
import { toItemStats } from '@core/messages/toItemStats';
import type { CarriedItem } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** `{ remainingMs, totalMs }`: the part left of a used one; null for one never used. */
function readDurationLeft(duration: unknown): number | null {
  if (!isRecord(duration)) return null;

  const { remainingMs, totalMs } = duration;
  if (!isFiniteNumber(remainingMs) || !isFiniteNumber(totalMs)) return null;
  if (totalMs <= 0 || remainingMs >= totalMs) return null;

  return Math.max(0, remainingMs / totalMs);
}

/** A carried or stored item for showing; a worn one looks as it does equipped. */
export function toCarriedItem(item: unknown, isWorn: boolean): CarriedItem | null {
  const stats = toItemStats(item);
  if (!stats || !isRecord(item)) return null;

  const itemId =
    isWorn && isFiniteNumber(item.equippedItemId) ? item.equippedItemId : (item.itemId as number);
  const { uid, count, duration, tier } = item;
  // A carried item says the time it has left, the Cyclopedia how long a new one lasts.
  if (isRecord(duration) && isFiniteNumber(duration.remainingMs))
    stats.durationMs = duration.remainingMs;

  const carried: CarriedItem = {
    kindId: item.itemId as number,
    itemId,
    count: isFiniteNumber(count) ? count : 1,
    stats,
  };
  if (isFiniteNumber(uid)) carried.uid = uid;
  const imbuements = toImbuements(item.imbuements);
  if (imbuements.length > 0) carried.imbuements = imbuements;
  if (isFiniteNumber(tier) && tier > 0) carried.tier = tier;
  const durationLeft = readDurationLeft(duration);
  if (durationLeft !== null) carried.durationLeft = durationLeft;
  if (item.sellLocked === true) carried.isSellLocked = true;
  if (item.bound === true) carried.isBound = true;
  // As the game: the field being there at all, whatever is in it.
  if (item.imbuements) carried.isImbued = true;
  if (isString(item.slot)) carried.slot = item.slot;
  // As the game: the one is said of goods and ammo, the other of unused rings and amulets.
  if (item.cumulative === true || item.piles === true) carried.isStackable = true;

  return carried;
}
