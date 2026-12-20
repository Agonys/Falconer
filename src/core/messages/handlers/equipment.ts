import { defineHandler } from '@core/messages/defineHandler';
import type { EquippedItem, SessionState } from '@core/session/SessionState';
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
  if (isFiniteNumber(message.gold)) state.gold = message.gold;
  if ('weapon' in equipment) state.weapon = readItem(equipment.weapon);
});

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
});

/** `ammo-rules`: `rules: [{ itemId, conditions?, enabled? }]`, the ammo the server may pick. */
export const ammoRules = defineHandler('ammo-rules', (message, state) => {
  if (!Array.isArray(message.rules)) return;

  state.ammoItemIds = message.rules.flatMap((rule) =>
    isRecord(rule) && isFiniteNumber(rule.itemId) ? [rule.itemId] : [],
  );
});
