import { defineHandler } from '@core/messages/defineHandler';
import { isString } from '@core/utils/validators';

/** The player moved to another place: the city, a hunt. */
export const instanceEnter = defineHandler('instance-enter', (message, state) => {
  if (isString(message.scenarioId)) state.scenarioId = message.scenarioId;
});
