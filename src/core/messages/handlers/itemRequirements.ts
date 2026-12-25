import { defineHandler } from '@core/messages/defineHandler';
import type { ItemRequirement } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toRequirement({ level, vocations }: Record<string, unknown>): ItemRequirement {
  return {
    ...(isFiniteNumber(level) && { level }),
    ...(Array.isArray(vocations) && { vocations: vocations.filter(isString) }),
  };
}

/** `item-requirements`: what wearing each item takes, sent by the server by itself. */
export const itemRequirements = defineHandler('item-requirements', (message, state) => {
  const { items } = message;
  if (!Array.isArray(items)) return false;

  state.itemRequirements = Object.fromEntries(
    items.flatMap((item) =>
      isRecord(item) && isFiniteNumber(item.itemId) ? [[item.itemId, toRequirement(item)]] : [],
    ),
  );
});
