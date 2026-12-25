import type { AccountChestPile } from '@core/depot/AccountChestState';
import { defineHandler } from '@core/messages/defineHandler';
import { toCarriedItem } from '@core/messages/toCarriedItem';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/**
 * `depot-update`: the whole depot, sent while it is open. Ignored unless the player opened ours
 * (`state.depot`): one on its way when it was closed would open it again.
 */
export const depotUpdate = defineHandler('depot-update', (message, state) => {
  const { slots, sortCategories, sortReadyInMs } = message;
  if (!Array.isArray(slots)) return false;
  if (!state.depot) return;

  const isWaiting = isFiniteNumber(sortReadyInMs) && sortReadyInMs > 0;
  state.depot = {
    ...state.depot,
    slots: slots.map((item) => toCarriedItem(item, false)),
    sortCategories: Array.isArray(sortCategories) ? sortCategories.filter(isString) : [],
    sortReadyAt: isWaiting ? Date.now() + sortReadyInMs : null,
  };
});

function toPile(pile: unknown): AccountChestPile | null {
  if (!isRecord(pile) || !isString(pile.id)) return null;

  const item = toCarriedItem(pile.item, false);

  return item && { id: pile.id, item };
}

/** `account-chest-update`: the whole chest; ignored unless the player opened our depot. */
export const accountChestUpdate = defineHandler('account-chest-update', (message, state) => {
  const { gold, goldPhase, slots, piles, busy } = message;
  if (!Array.isArray(piles)) return false;
  if (!isFiniteNumber(gold) || !isFiniteNumber(goldPhase) || !isFiniteNumber(slots)) return false;
  if (!state.depot) return;

  const known = piles.map(toPile).filter((pile) => pile !== null);
  state.depot = {
    ...state.depot,
    chest: { gold, goldPhase, slots, piles: known, isBusy: busy === true },
  };
});
