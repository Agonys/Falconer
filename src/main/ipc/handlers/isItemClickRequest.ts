import type { ItemClickRequest } from '@shared/views/ItemClick';
import { isSlotId } from '@shared/workspace/isSlotId';

/** The game's own input takes 9 digits. */
const MAX_OWN_VALUE = 999_999_999;

function toRecord(value: unknown): Record<string, unknown> {
  return Object(value) as Record<string, unknown>;
}

function isWhole(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isPlace(value: unknown): boolean {
  const { container, index, slot } = toRecord(value);
  if (container === 'equipment') return typeof slot === 'string';

  const isBag = container === 'backpack' || container === 'satchel' || container === 'depot';

  return isBag && isWhole(index);
}

function isMove({ to, toUid, count, stackCount }: Record<string, unknown>): boolean {
  return isPlace(to) && (toUid === null || isWhole(toUid)) && isWhole(count) && isWhole(stackCount);
}

function isAction(value: unknown): boolean {
  const action = toRecord(value);
  switch (action.type) {
    case 'equip':
    case 'use':
      return true;
    case 'move':
      return isMove(action);
    case 'depot-transfer':
      return isWhole(action.count) && isWhole(action.stackCount);
    case 'lock-sell':
      return typeof action.isLocked === 'boolean';
    case 'loot-destination':
      return action.destination === 'backpack' || action.destination === 'satchel';
    case 'analyzer-value':
      if (action.mode === 'custom') return isWhole(action.value) && action.value <= MAX_OWN_VALUE;

      return action.mode === 'npc' || action.mode === 'auction';
    case 'destroy':
      return typeof action.isWholeKind === 'boolean' && isWhole(action.count);
    default:
      return false;
  }
}

export function isItemClickRequest(request: unknown): request is ItemClickRequest {
  const { slotId, target, action } = toRecord(request);
  const { place, uid } = toRecord(target);

  return isSlotId(slotId) && isPlace(place) && isWhole(uid) && isAction(action);
}
