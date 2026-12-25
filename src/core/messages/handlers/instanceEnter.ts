import { defineHandler } from '@core/messages/defineHandler';
import { isHunting } from '@core/prey/isHunting';
import { rebasePrey } from '@core/prey/rebasePrey';
import { rebaseDurations } from '@core/session/rebaseDurations';
import { isString } from '@core/utils/validators';

/** The player moved to another place: the city, a hunt. */
export const instanceEnter = defineHandler('instance-enter', (message, state) => {
  if (!isString(message.scenarioId)) return false;

  const nowMs = Date.now();
  if (state.inventory)
    state.inventory = rebaseDurations(state.inventory, isHunting(state.scenarioId), nowMs);
  state.scenarioId = message.scenarioId;
  // The depot is the city's: leaving closes it.
  if (isHunting(state.scenarioId)) state.depot = null;
  if (state.prey) state.prey = rebasePrey(state.prey, isHunting(state.scenarioId), nowMs);
});
