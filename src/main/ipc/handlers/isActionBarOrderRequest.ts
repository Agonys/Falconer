import type { ActionBarOrder } from '@shared/views/ActionBar';
import { isSlotId } from '@shared/workspace/isSlotId';

const SLOT_COUNT = 20;
const MAX_SET_NAME_LENGTH = 60;

function isListOfSlots(value: unknown, isEntry: (entry: unknown) => boolean): boolean {
  return (
    Array.isArray(value) &&
    value.length === SLOT_COUNT &&
    value.every((entry) => entry === null || isEntry(entry))
  );
}

export function isActionBarOrderRequest(
  request: unknown,
): request is { slotId: string; order: ActionBarOrder } {
  const { slotId, order: given } = Object(request);
  const { setName, actionIds, order } = Object(given);
  if (!isSlotId(slotId) || typeof setName !== 'string') return false;
  if (setName.length > MAX_SET_NAME_LENGTH) return false;
  if (!isListOfSlots(actionIds, (id) => typeof id === 'string')) return false;

  return isListOfSlots(order, (from) => Number.isInteger(from));
}
