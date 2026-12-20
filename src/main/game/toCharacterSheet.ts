import type { CarriedItem, ItemValues, SessionState } from '@core/session/SessionState';
import type { CharacterSheet, SheetItem } from '@shared/views/CharacterSheet';

function toSheetItem(item: CarriedItem | null, values: ItemValues): SheetItem | null {
  if (!item) return null;

  return { ...item, npcValue: values.npc[item.itemId], auctionValue: values.auction[item.itemId] };
}

/** The items with their prices, only those carried: the game's price lists are thousands long. */
function toSheetInventory(state: SessionState): CharacterSheet['inventory'] {
  const { inventory, itemValues } = state;
  if (!inventory) return null;

  const price = (item: CarriedItem | null) => toSheetItem(item, itemValues);

  return {
    equipment: Object.fromEntries(
      Object.entries(inventory.equipment).map(([slot, item]) => [slot, price(item)]),
    ),
    backpack: inventory.backpack.map(price),
    satchel: inventory.satchel.map(price),
  };
}

/**
 * What the Character screen is told of a session: the one sent before while nothing in it
 * changed, and null while there is nothing to tell.
 */
export function toCharacterSheet(
  state: SessionState,
  sent: CharacterSheet | null,
): CharacterSheet | null {
  const { outfit, gold, statusIds } = state;
  if (!sent && !outfit && !state.inventory) return null;

  const sheet: CharacterSheet = {
    outfit,
    inventory: toSheetInventory(state),
    gold,
    twitchBonusIds: statusIds.filter((id) => id.startsWith('twitch-')).sort(),
  };

  return sent && JSON.stringify(sent) === JSON.stringify(sheet) ? sent : sheet;
}
