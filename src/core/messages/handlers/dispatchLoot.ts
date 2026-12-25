import { defineHandler } from '@core/messages/defineHandler';
import type { SessionState } from '@core/session/SessionState';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

function areNumbers(value: unknown): value is number[] {
  return Array.isArray(value) && value.every(isFiniteNumber);
}

function isRoute(value: unknown): value is [number, 'depot' | 'guild'] {
  if (!Array.isArray(value) || value.length !== 2) return false;

  return isFiniteNumber(value[0]) && (value[1] === 'depot' || value[1] === 'guild');
}

/** `auto-loot-update`: every item hunts don't pick up. */
export const autoLootUpdate = defineHandler('auto-loot-update', (message, state) => {
  const { disabledItemIds } = message;
  if (!areNumbers(disabledItemIds)) return false;

  state.dispatch = { ...state.dispatch, disabledLootIds: disabledItemIds };
});

/** `loot-destinations`: the player's choices, all of them: `{ entries: [{ itemId, destination }] }`. */
export const lootDestinations = defineHandler('loot-destinations', (message, state) => {
  if (!Array.isArray(message.entries)) return false;

  const destinations: SessionState['lootDestinations'] = {};
  for (const entry of message.entries) {
    if (!isRecord(entry) || !isFiniteNumber(entry.itemId)) continue;

    const { itemId, destination } = entry;
    if (destination === 'backpack' || destination === 'satchel') destinations[itemId] = destination;
  }
  state.lootDestinations = destinations;
});

/** `quick-sell-update`: the marked items, and where those not sold go. */
export const quickSellUpdate = defineHandler('quick-sell-update', (message, state) => {
  const { itemIds, routes = [], guildItemIds } = message;
  if (!areNumbers(itemIds) || !Array.isArray(routes) || !routes.every(isRoute)) return false;

  state.dispatch = {
    ...state.dispatch,
    markedItemIds: itemIds,
    routes: Object.fromEntries(routes),
    guildItemIds: areNumbers(guildItemIds) ? guildItemIds : state.dispatch.guildItemIds,
  };
});

/** `hunt-quick-sell-state`: the time left before the next dispatch, and the server's own sales. */
export const huntQuickSellState = defineHandler('hunt-quick-sell-state', (message, state) => {
  const { remainingMs, timerMs, previewMs, previewTrigger } = message;
  if (!isFiniteNumber(remainingMs)) return false;

  const endsAt = (milliseconds: unknown): number | null =>
    isFiniteNumber(milliseconds) && milliseconds > 0 ? Date.now() + milliseconds : null;
  const previewEndsAt = endsAt(previewMs);
  state.dispatch = {
    ...state.dispatch,
    cooldownEndsAt: endsAt(remainingMs),
    sellTimerEndsAt: endsAt(timerMs),
    preview:
      previewEndsAt === null
        ? null
        : { endsAt: previewEndsAt, trigger: previewTrigger === 'capacity' ? 'capacity' : 'timer' },
  };
});

/** `hunt-sell-rules`: when the server sells on its own. */
export const huntSellRules = defineHandler('hunt-sell-rules', (message, state) => {
  const { rules } = message;
  if (!isRecord(rules)) return false;

  const { onCapacityFull, everyHalfHour } = rules;
  if (typeof onCapacityFull !== 'boolean' || typeof everyHalfHour !== 'boolean') return false;

  state.dispatch = { ...state.dispatch, sellRules: { onCapacityFull, everyHalfHour } };
});
