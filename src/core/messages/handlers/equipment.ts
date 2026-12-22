import { defineHandler } from '@core/messages/defineHandler';
import { toImbuements } from '@core/messages/toImbuements';
import { toItemStats } from '@core/messages/toItemStats';
import type {
  CarriedItem,
  EquippedItem,
  Inventory,
  SessionState,
} from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** An equipment slot's item: `{ itemId, name, equippedItemId? }`; anything else is an empty slot. */
function readItem(item: unknown): EquippedItem | null {
  if (!isRecord(item) || !isString(item.name)) return null;

  const itemId = isFiniteNumber(item.equippedItemId) ? item.equippedItemId : item.itemId;
  if (!isFiniteNumber(itemId)) return null;

  return { itemId, name: item.name, usesAmmo: isString(item.ammoType) };
}

/** What an item weighs, the whole stack: `weight` is one piece's, in hundredths of an oz. */
function weightOf(item: unknown): number {
  if (!isRecord(item) || !isFiniteNumber(item.weight)) return 0;

  return item.weight * (isFiniteNumber(item.count) ? item.count : 1);
}

/** `{ remainingMs, totalMs }`: the part left of a used one; null for one never used. */
function readDurationLeft(duration: unknown): number | null {
  if (!isRecord(duration)) return null;

  const { remainingMs, totalMs } = duration;
  if (!isFiniteNumber(remainingMs) || !isFiniteNumber(totalMs)) return null;
  if (totalMs <= 0 || remainingMs >= totalMs) return null;

  return Math.max(0, remainingMs / totalMs);
}

/** A carried item for showing; a worn one looks as it does equipped. */
function readCarried(item: unknown, isWorn: boolean): CarriedItem | null {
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

function readInventory(slots: unknown[], satchel: unknown, equipment: object): Inventory {
  return {
    equipment: Object.fromEntries(
      Object.entries(equipment).map(([slot, item]) => [slot, readCarried(item, true)]),
    ),
    backpack: slots.map((item) => readCarried(item, false)),
    satchel: Array.isArray(satchel) ? satchel.map((item) => readCarried(item, false)) : [],
  };
}

/**
 * `player-inventory`: everything the player carries. `slots`, the backpack's, by position;
 * `equipment`, by slot (`weapon`, `armor`, `backpack`…), null when empty.
 */
export const playerInventory = defineHandler('player-inventory', (message, state) => {
  const { slots, equipment } = message;
  if (!Array.isArray(slots) || !isRecord(equipment)) return;

  const carried: NonNullable<SessionState['carried']> = { backpack: {}, equipment: {} };
  slots.forEach((item, index) => {
    const weight = weightOf(item);
    if (weight > 0) carried.backpack[index] = weight;
  });
  for (const [slot, item] of Object.entries(equipment)) {
    const weight = weightOf(item);
    if (weight > 0) carried.equipment[slot] = weight;
  }

  state.carried = carried;
  state.inventory = readInventory(slots, message.satchel, equipment);
  if (isFiniteNumber(message.gold)) state.gold = message.gold;
  if ('weapon' in equipment) state.weapon = readItem(equipment.weapon);
});

/** The same change, in the items shown: `inventory` is a copy of our own to write in. */
function placeItem(change: Record<string, unknown>, inventory: Inventory): void {
  const { container, slot, index, item } = change;
  if (container === 'equipment' && isString(slot)) {
    inventory.equipment[slot] = readCarried(item, true);
    return;
  }
  if (container !== 'backpack' && container !== 'satchel') return;
  if (!isFiniteNumber(index) || !Number.isInteger(index) || index < 0 || index >= 1000) return;

  inventory[container][index] = readCarried(item, false);
}

/** A container at its size as the game says it (unsaid: as it is), holes as empty slots. */
function resize(items: (CarriedItem | null)[], size: unknown): (CarriedItem | null)[] {
  const isSize = isFiniteNumber(size) && Number.isInteger(size) && size >= 0 && size < 1000;
  const length = isSize ? size : items.length;

  return Array.from({ length }, (_, index) => items[index] ?? null);
}

/** A new inventory with the changes in: whoever compares the old one sees it changed. */
function changeInventory(
  inventory: Inventory,
  changes: unknown[],
  slotCount: unknown,
  satchelCount: unknown,
): Inventory {
  const next: Inventory = {
    equipment: { ...inventory.equipment },
    backpack: [...inventory.backpack],
    satchel: [...inventory.satchel],
  };
  for (const change of changes) {
    if (isRecord(change)) placeItem(change, next);
  }
  next.backpack = resize(next.backpack, slotCount);
  next.satchel = resize(next.satchel, satchelCount);

  return next;
}

function readChange(change: unknown, state: SessionState): void {
  if (!isRecord(change)) return;

  const { container, slot, index, item } = change;
  const { carried } = state;
  if (container === 'backpack' && isFiniteNumber(index)) {
    if (carried) carried.backpack[index] = weightOf(item);
  } else if (container === 'equipment' && isString(slot)) {
    if (carried) carried.equipment[slot] = weightOf(item);
    if (slot === 'weapon') state.weapon = readItem(item);
  }
}

/** Slots past the backpack's size are gone. */
function trimBackpack(slotCount: unknown, state: SessionState): void {
  const { carried } = state;
  if (!carried || !isFiniteNumber(slotCount)) return;

  for (const index of Object.keys(carried.backpack).map(Number)) {
    if (index >= slotCount) delete carried.backpack[index];
  }
}

/** `inventory-delta`: `changes: [{ container, slot?, index?, item | null }]`, what moved. */
export const inventoryDelta = defineHandler('inventory-delta', (message, state) => {
  if (isFiniteNumber(message.gold)) state.gold = message.gold;
  if (!Array.isArray(message.changes)) return;

  for (const change of message.changes) readChange(change, state);
  trimBackpack(message.slotCount, state);
  const { changes, slotCount, satchelCount } = message;
  if (state.inventory)
    state.inventory = changeInventory(state.inventory, changes, slotCount, satchelCount);
});

/** `ammo-rules`: `rules: [{ itemId, conditions?, enabled? }]`, the ammo the server may pick. */
export const ammoRules = defineHandler('ammo-rules', (message, state) => {
  if (!Array.isArray(message.rules)) return;

  state.ammoItemIds = message.rules.flatMap((rule) =>
    isRecord(rule) && isFiniteNumber(rule.itemId) ? [rule.itemId] : [],
  );
});
