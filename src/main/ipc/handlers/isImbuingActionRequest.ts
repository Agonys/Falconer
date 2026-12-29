import type { ImbuingAction } from '@shared/views/Imbuing';
import { isSlotId } from '@shared/workspace/isSlotId';

function toRecord(value: unknown): Record<string, unknown> {
  return Object(value) as Record<string, unknown>;
}

function isWhole(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isTarget(value: unknown): boolean {
  const { place, uid } = toRecord(value);
  const { container, index, slot } = toRecord(place);
  if (!isWhole(uid)) return false;
  if (container === 'equipment') return typeof slot === 'string';

  return (container === 'backpack' || container === 'satchel') && isWhole(index);
}

function isAction(value: unknown): boolean {
  const action = toRecord(value);
  if (action.type === 'open') return true;
  if (!isTarget(action.target) || !isWhole(action.slot)) return false;
  if (action.type === 'clear') return true;

  const { type, imbuementId, protect, useGoldTokens, durationMultiplier } = action;

  return (
    type === 'apply' &&
    typeof imbuementId === 'string' &&
    typeof protect === 'boolean' &&
    typeof useGoldTokens === 'boolean' &&
    isWhole(durationMultiplier) &&
    durationMultiplier > 0
  );
}

export function isImbuingActionRequest(
  request: unknown,
): request is { slotId: string; action: ImbuingAction } {
  const { slotId, action } = toRecord(request);

  return isSlotId(slotId) && isAction(action);
}
