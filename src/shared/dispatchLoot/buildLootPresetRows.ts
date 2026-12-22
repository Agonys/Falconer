import type { DispatchDestination, DispatchView } from '@shared/views/DispatchLoot';
import type { HuntLoot } from '@shared/views/HuntSummary';
import { COIN_ITEM_IDS } from './buildDispatchRows';

export interface LootPresetRow extends HuntLoot {
  /** Always picked up, never dispatched. */
  isCoin: boolean;
  /** Picked up while hunting; null until the game said. */
  isTaken: boolean | null;
  /** Where it is marked to go; null: it isn't dispatched. */
  destination: DispatchDestination | null;
  /** Why it can't be marked for each place; null: it can. */
  blocked: Record<DispatchDestination, string | null>;
}

type Preset = Pick<
  DispatchView,
  'disabledLootIds' | 'markedItemIds' | 'routes' | 'guildItemIds'
> | null;

/** As the game's hunt window: the shop must buy it, the guild bank must take it. */
function findBlocks(
  itemId: number,
  preset: Preset,
  npcPrices: Record<number, number>,
): LootPresetRow['blocked'] {
  if (!preset?.markedItemIds) {
    const unknown = 'The game hasn’t said what’s marked yet';

    return { sell: unknown, depot: unknown, guild: unknown };
  }

  return {
    sell: (npcPrices[itemId] ?? 0) > 0 ? null : 'The shop does not buy this',
    depot: null,
    guild: preset.guildItemIds.includes(itemId)
      ? null
      : 'The guild bank takes creature products only',
  };
}

/** One row per item the hunt drops, in the list's order; an item listed twice is one row. */
export function buildLootPresetRows(
  loot: readonly HuntLoot[],
  preset: Preset,
  npcPrices: Record<number, number>,
): LootPresetRow[] {
  const items = new Map(loot.map((item) => [item.itemId, item]));

  return [...items.values()].map((item) => {
    const { itemId } = item;
    const isMarked = preset?.markedItemIds?.includes(itemId) === true;

    return {
      ...item,
      isCoin: COIN_ITEM_IDS.has(itemId),
      isTaken: preset?.disabledLootIds ? !preset.disabledLootIds.includes(itemId) : null,
      destination: isMarked ? (preset.routes[itemId] ?? 'sell') : null,
      blocked: findBlocks(itemId, preset, npcPrices),
    };
  });
}
