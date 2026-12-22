import { COIN_ITEM_IDS } from '@shared/dispatchLoot/buildDispatchRows';
import type { HuntSummary } from '@shared/views/HuntSummary';

/** The hunts without coins in their loot: nothing about them can be set, so the page hides them. */
export function withoutCoins(hunts: HuntSummary[]): HuntSummary[] {
  return hunts.map((hunt) => ({
    ...hunt,
    loot: hunt.loot.filter(({ itemId }) => !COIN_ITEM_IDS.has(itemId)),
  }));
}
