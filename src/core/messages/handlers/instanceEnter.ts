import { defineHandler } from '@core/messages/defineHandler';
import { isHunting } from '@core/prey/isHunting';
import { rebasePrey } from '@core/prey/rebasePrey';
import { isString } from '@core/utils/validators';

/** The player moved to another place: the city, a hunt. */
export const instanceEnter = defineHandler('instance-enter', (message, state) => {
  if (!isString(message.scenarioId)) return;

  state.scenarioId = message.scenarioId;
  if (state.prey) state.prey = rebasePrey(state.prey, isHunting(state.scenarioId), Date.now());
});
