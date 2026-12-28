import { isSlotId } from '@shared/workspace/isSlotId';

export function isSlotRequest(request: unknown): request is { slotId: string } {
  return isSlotId((Object(request) as { slotId?: unknown }).slotId);
}
