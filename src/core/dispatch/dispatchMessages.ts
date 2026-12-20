import type { GameMessage } from '@core/protocol/messageTypes';
import type { DispatchDestination, SellRules } from './DispatchState';

/** Where a dispatch can be asked from: a shop's sale in the city, a courier from a hunt. */
export type DispatchReach = 'city' | 'hunt';

const CITY_SCENARIO_ID = 'main-city';
const BOSS_SCENARIO_PREFIX = 'boss-';

/** As the game has it: the city, a hunt or a boss run; nowhere else (arenas, towers, quests). */
export function findDispatchReach(
  scenarioId: string | null,
  huntIds: readonly string[],
): DispatchReach | null {
  if (scenarioId === null) return null;
  if (scenarioId === CITY_SCENARIO_ID) return 'city';

  const isHunt = huntIds.includes(scenarioId) || scenarioId.startsWith(BOSS_SCENARIO_PREFIX);

  return isHunt ? 'hunt' : null;
}

/** The message "Dispatch" sends; null when the game wouldn't send one now. */
export function createDispatchMessage(
  reach: DispatchReach | null,
  cooldownEndsAt: number | null,
  now: number,
): GameMessage | null {
  if (reach === 'city') return { type: 'shop-quick-sell' };
  if (reach !== 'hunt') return null;
  if (cooldownEndsAt !== null && cooldownEndsAt > now) return null;

  return { type: 'hunt-quick-sell' };
}

/** An item marked for a destination, or its mark taken off (`destination` null). */
export function createMarkMessage(
  itemId: number,
  destination: DispatchDestination | null,
): GameMessage {
  if (destination === null) return { type: 'quick-sell-configure', itemId, enabled: false };

  return { type: 'quick-sell-configure', itemId, enabled: true, destination };
}

export function createSellRulesMessage({ onCapacityFull, everyHalfHour }: SellRules): GameMessage {
  return { type: 'set-hunt-sell-rules', rules: { onCapacityFull, everyHalfHour } };
}
