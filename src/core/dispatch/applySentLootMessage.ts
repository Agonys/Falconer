import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import { isFiniteNumber, isString } from '@core/utils/validators';

/**
 * The choices the server answers nothing to, taken from what was sent: in regular mode by the
 * game's own page, on a click there or here. Returns whether the state changed.
 */
export function applySentLootMessage(state: SessionState, message: GameMessage): boolean {
  const { type, disabledItemIds, huntIds } = message;

  if (type === 'set-auto-loot') {
    if (!Array.isArray(disabledItemIds) || !disabledItemIds.every(isFiniteNumber)) return false;

    state.dispatch = { ...state.dispatch, disabledLootIds: disabledItemIds };
    return true;
  }

  if (type !== 'set-hunt-favorites') return false;
  if (!Array.isArray(huntIds) || !huntIds.every(isString)) return false;

  state.huntFavorites = huntIds;
  return true;
}
