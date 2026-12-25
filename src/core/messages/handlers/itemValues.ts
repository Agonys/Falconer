import { defineHandler } from '@core/messages/defineHandler';
import type { AnalyzerValue } from '@core/session/SessionState';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

const MODES: readonly AnalyzerValue['mode'][] = ['npc', 'auction', 'custom'];

/** `[[itemId, price], …]`; null when it isn't a list. */
function readPrices(pairs: unknown): Record<number, number> | null {
  if (!Array.isArray(pairs)) return null;

  const prices: Record<number, number> = {};
  for (const pair of pairs) {
    if (Array.isArray(pair) && isFiniteNumber(pair[0]) && isFiniteNumber(pair[1])) {
      prices[pair[0]] = pair[1];
    }
  }

  return prices;
}

/** The game's prices: `{ npc?: [[itemId, price]], auction: [[itemId, price]] }`. */
export const itemValues = defineHandler('item-values', (message, state) => {
  const npc = readPrices(message.npc);
  const auction = readPrices(message.auction);
  if (npc) state.itemValues.npc = npc;
  if (!auction) return false;

  state.itemValues.auction = auction;
});

function isMode(mode: unknown): mode is AnalyzerValue['mode'] {
  return MODES.includes(mode as AnalyzerValue['mode']);
}

/** The player's choices, all of them each time: `{ entries: [{ itemId, mode, value? }] }`. */
export const analyzerValues = defineHandler('analyzer-values', (message, state) => {
  if (!Array.isArray(message.entries)) return false;

  const values: Record<number, AnalyzerValue> = {};
  for (const entry of message.entries) {
    if (!isRecord(entry) || !isFiniteNumber(entry.itemId) || !isMode(entry.mode)) continue;

    values[entry.itemId] = {
      mode: entry.mode,
      value: isFiniteNumber(entry.value) ? entry.value : null,
    };
  }
  state.analyzerValues = values;
});
