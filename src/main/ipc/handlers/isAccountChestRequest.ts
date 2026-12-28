import type { AccountChestAction } from '@shared/views/AccountChestAction';
import { isSlotId } from '@shared/workspace/isSlotId';

function toRecord(value: unknown): Record<string, unknown> {
  return Object(value) as Record<string, unknown>;
}

function isWhole(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isBag(value: unknown): boolean {
  return value === 'backpack' || value === 'satchel';
}

function isBagTarget(value: unknown): boolean {
  const { place, uid } = toRecord(value);
  const { container, index } = toRecord(place);

  return isBag(container) && isWhole(index) && isWhole(uid);
}

function isAction(value: unknown): boolean {
  const { type, target, pileId, to, count, stackCount, amount, slot, phase } = toRecord(value);
  switch (type) {
    case 'open':
      return true;
    case 'deposit-item':
      return isBagTarget(target) && isWhole(count) && isWhole(stackCount);
    case 'withdraw-item':
      return (
        typeof pileId === 'string' &&
        (to === undefined || isBag(to)) &&
        isWhole(count) &&
        isWhole(stackCount)
      );
    case 'deposit-gold':
    case 'withdraw-gold':
      return isWhole(amount);
    case 'unlock-slot':
      return isWhole(slot);
    case 'unlock-gold':
      return isWhole(phase);
    default:
      return false;
  }
}

export function isAccountChestRequest(
  request: unknown,
): request is { slotId: string; action: AccountChestAction } {
  const { slotId, action } = toRecord(request);

  return isSlotId(slotId) && isAction(action);
}
