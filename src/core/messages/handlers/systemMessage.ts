import { defineHandler } from '@core/messages/defineHandler';
import { readHuntReturn } from '@core/messages/huntReturns';
import { isRecord, isString } from '@core/utils/validators';

/** A line from the server; only "… heading back to the city" is kept, as the last return. */
export const systemMessage = defineHandler('system-message', (message, state) => {
  const { text, template, params } = message;
  if (!isString(text)) return false;

  const line = readHuntReturn(
    text,
    isString(template) ? template : undefined,
    isRecord(params) ? params : undefined,
  );
  if (!line) return;

  state.huntReturn = { ...line, text, count: (state.huntReturn?.count ?? 0) + 1 };
});
