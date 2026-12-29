import type { BattleClick } from '@shared/views/Hunting';
import { isSlotId } from '@shared/workspace/isSlotId';

export function isBattleRequest(
  request: unknown,
): request is { slotId: string; click: BattleClick } {
  const { slotId, click } = Object(request);
  const { kind, stance, tiles, isOn, targetStrategy, followPlayerId } = Object(click);
  if (!isSlotId(slotId)) return false;

  switch (kind) {
    case 'stance':
      return typeof stance === 'string';
    case 'distance':
      return Number.isInteger(tiles);
    case 'kite':
      return typeof isOn === 'boolean';
    case 'target':
      return (
        typeof targetStrategy === 'string' &&
        (followPlayerId === undefined || Number.isInteger(followPlayerId))
      );
    default:
      return false;
  }
}
