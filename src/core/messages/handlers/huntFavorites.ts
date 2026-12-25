import { defineHandler } from '@core/messages/defineHandler';
import { isString } from '@core/utils/validators';

/** The character's favourite hunts, as the game keeps them: always the whole list. */
export const huntFavorites = defineHandler('hunt-favorites', (message, state) => {
  const { huntIds } = message;
  if (!Array.isArray(huntIds) || !huntIds.every(isString)) return false;

  state.huntFavorites = huntIds;
});
