import { toImbuable, toImbuements } from '@core/messages/toImbuements';
import { toItemStats } from '@core/messages/toItemStats';
import type { CarriedItem, ItemDuration } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function readDuration(duration: unknown): ItemDuration | null {
  if (!isRecord(duration)) return null;

  const { remainingMs, totalMs } = duration;
  if (!isFiniteNumber(remainingMs) || !isFiniteNumber(totalMs) || totalMs <= 0) return null;

  return { remainingMs, totalMs, saidAtMs: Date.now() };
}

/** A carried or stored item for showing; a worn one looks as it does equipped. */
export function toCarriedItem(item: unknown, isWorn: boolean): CarriedItem | null {
  const stats = toItemStats(item);
  if (!stats || !isRecord(item)) return null;

  const itemId =
    isWorn && isFiniteNumber(item.equippedItemId) ? item.equippedItemId : (item.itemId as number);
  const { uid, count, tier, chargesTotal } = item;

  const carried: CarriedItem = {
    kindId: item.itemId as number,
    itemId,
    count: isFiniteNumber(count) ? count : 1,
    stats,
  };
  if (isFiniteNumber(uid)) carried.uid = uid;
  const imbuements = toImbuements(item.imbuements);
  if (imbuements.length > 0) carried.imbuements = imbuements;
  const imbuable = toImbuable(item.imbuable);
  if (imbuable.length > 0) carried.imbuable = imbuable;
  if (isFiniteNumber(tier) && tier > 0) carried.tier = tier;
  if (isFiniteNumber(chargesTotal) && chargesTotal > 0) carried.chargesTotal = chargesTotal;
  const duration = readDuration(item.duration);
  if (duration) {
    carried.duration = duration;
    const { remainingMs, totalMs } = duration;
    if (remainingMs < totalMs) carried.durationLeft = Math.max(0, remainingMs / totalMs);
  }
  if (item.sellLocked === true) carried.isSellLocked = true;
  if (item.bound === true) carried.isBound = true;
  // As the game: the field being there at all, whatever is in it.
  if (item.imbuements) carried.isImbued = true;
  if (isString(item.slot)) carried.slot = item.slot;
  if (item.usable === true && isString(item.trains)) carried.trains = item.trains;
  // As the game: the one is said of goods and ammo, the other of unused rings and amulets.
  if (item.cumulative === true || item.piles === true) carried.isStackable = true;

  return carried;
}
