import { findItem } from '@core/inventory/findItem';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import type { ImbuingAction } from './ImbuingAction';

const CITY_SCENARIO_ID = 'main-city';

/**
 * The one message of a click in the shrine window; null when what was clicked isn't so any more,
 * or outside the city, where the game has no shrine and the server answers nothing.
 * The shapes are the game's own page's: "add hours" is an apply on the slot that holds it.
 */
export function createImbuementMessage(
  state: Pick<SessionState, 'inventory' | 'imbuing' | 'scenarioId'>,
  action: ImbuingAction,
): GameMessage | null {
  if (state.scenarioId !== CITY_SCENARIO_ID) return null;
  if (action.type === 'open') return { type: 'imbuement-open' };

  const { target, slot } = action;
  const { shrine } = state.imbuing;
  const item = state.inventory && findItem(state.inventory, target.place);
  if (!shrine || !item || item.uid !== target.uid) return null;
  if (slot < 0 || slot >= item.stats.imbuementSlots) return null;

  const active = item.imbuements?.find((entry) => entry.slot === slot && entry.remainingMs > 0);
  const ref = target.place;
  if (action.type === 'clear') return active ? { type: 'imbuement-clear', ref, slot } : null;

  const { imbuementId, protect, useGoldTokens, durationMultiplier } = action;
  if (!shrine.offers.some((offer) => offer.id === imbuementId)) return null;

  const timeLeftMs = active?.remainingMs ?? 0;
  if (active && active.id !== imbuementId) return null;
  if (timeLeftMs + shrine.durationMs * durationMultiplier > shrine.maxDurationMs) return null;

  return {
    type: 'imbuement-apply',
    ref,
    slot,
    imbuementId,
    protect,
    useGoldTokens,
    durationMultiplier,
  };
}
