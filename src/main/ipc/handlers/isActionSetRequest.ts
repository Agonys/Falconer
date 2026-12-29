import type { ActionSetClick } from '@shared/views/ActionBar';
import { isSlotId } from '@shared/workspace/isSlotId';

/** More than the game allows: only to refuse what isn't a set's name at all. */
const MAX_GIVEN_NAME_LENGTH = 60;

export function isActionSetRequest(
  request: unknown,
): request is { slotId: string; click: ActionSetClick } {
  const { slotId, click } = Object(request);
  const { kind, name, index } = Object(click);
  if (!isSlotId(slotId)) return false;
  if (typeof name !== 'string' || name.length > MAX_GIVEN_NAME_LENGTH) return false;
  if (kind === 'save' || kind === 'clear') return true;

  return (kind === 'switch' || kind === 'delete') && Number.isInteger(index) && index >= 0;
}
