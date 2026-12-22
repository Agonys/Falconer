import type { GameMessage } from '@core/protocol/messageTypes';
import type { DispatchDestination, SellRules } from './DispatchState';

/** Where a dispatch can be asked from: a shop's sale in the city, a courier from a hunt. */
export type DispatchReach = 'city' | 'hunt';

/** What `import-loot-config` says of one item. */
export interface LootImportEntry {
  itemId: number;
  autoLoot: boolean;
  destination: DispatchDestination | null;
}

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

/**
 * Items picked up while hunting, or not. The game takes the whole list of those that aren't, so
 * there is no message while the server hasn't said it: it would wipe the player's choices.
 */
export function createAutoLootMessage(
  disabledLootIds: readonly number[] | null,
  itemIds: readonly number[],
  isTaken: boolean,
): { type: 'set-auto-loot'; disabledItemIds: number[] } | null {
  if (disabledLootIds === null) return null;

  const changed = new Set(itemIds);
  const others = disabledLootIds.filter((disabledId) => !changed.has(disabledId));

  return { type: 'set-auto-loot', disabledItemIds: isTaken ? others : [...others, ...changed] };
}

/**
 * Many items marked for one destination in one message, the game's loot-code import: it changes
 * the items in it alone. Each entry also says whether the item is picked up, so there is none
 * until the server said that. `listedCount` is of the list the items are from, as the game tells.
 */
export function createImportLootMessage(
  disabledLootIds: readonly number[] | null,
  itemIds: readonly number[],
  destination: DispatchDestination,
  listedCount: number,
): GameMessage | null {
  if (disabledLootIds === null || itemIds.length === 0) return null;

  const entries = itemIds.map((itemId) => ({
    itemId,
    autoLoot: !disabledLootIds.includes(itemId),
    destination,
  }));

  return createLootCodeMessage(entries, listedCount);
}

/** A pasted loot code's items, as the game's "Import" sends them. */
export function createLootCodeMessage(
  entries: readonly LootImportEntry[],
  listedCount: number,
): GameMessage {
  return {
    type: 'import-loot-config',
    entries,
    scope: { covered: entries.length, total: listedCount },
  };
}

export function createSellRulesMessage({ onCapacityFull, everyHalfHour }: SellRules): GameMessage {
  return { type: 'set-hunt-sell-rules', rules: { onCapacityFull, everyHalfHour } };
}
