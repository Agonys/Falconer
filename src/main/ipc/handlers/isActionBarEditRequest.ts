import { isActionChange } from '@main/savedActions/isActionChange';
import type { ActionBarEdit } from '@shared/views/ActionBar';

const SLOT_COUNT = 20;

export function isActionBarEditRequest(
  request: unknown,
): request is { slotId: string; edit: ActionBarEdit } {
  const { slotId, edit } = Object(request);
  const { slot, actionId, change } = Object(edit);
  if (typeof slotId !== 'string') return false;
  if (actionId !== null && typeof actionId !== 'string') return false;
  if (!Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT) return false;

  return change === null || isActionChange(change);
}
