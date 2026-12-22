import { defineHandler } from '@core/messages/defineHandler';
import { toCarriedItem } from '@core/messages/toCarriedItem';
import { isFiniteNumber, isString } from '@core/utils/validators';

/**
 * `depot-update`: the whole depot, sent while it is open. Ignored unless the player opened ours
 * (`state.depot`): one on its way when it was closed would open it again.
 */
export const depotUpdate = defineHandler('depot-update', (message, state) => {
  const { slots, sortCategories, sortReadyInMs } = message;
  if (!state.depot || !Array.isArray(slots)) return;

  const isWaiting = isFiniteNumber(sortReadyInMs) && sortReadyInMs > 0;
  state.depot = {
    slots: slots.map((item) => toCarriedItem(item, false)),
    sortCategories: Array.isArray(sortCategories) ? sortCategories.filter(isString) : [],
    sortReadyAt: isWaiting ? Date.now() + sortReadyInMs : null,
  };
});
