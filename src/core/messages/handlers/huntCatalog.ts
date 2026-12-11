import { defineHandler } from '@core/messages/defineHandler';
import { isRecord, isString } from '@core/utils/validators';

/** Every hunt the game has: only the names are kept, to name the place a player hunts in. */
export const huntCatalog = defineHandler('hunt-catalog', (message, state) => {
  if (!Array.isArray(message.hunts)) return;

  const huntNames: Record<string, string> = {};
  for (const hunt of message.hunts) {
    if (isRecord(hunt) && isString(hunt.id) && isString(hunt.name)) huntNames[hunt.id] = hunt.name;
  }
  state.huntNames = huntNames;
});
