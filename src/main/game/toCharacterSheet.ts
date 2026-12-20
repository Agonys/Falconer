import type { CarriedItem, ItemValues, SessionState } from '@core/session/SessionState';
import type { CharacterSheet, SheetItem } from '@shared/views/CharacterSheet';
import { toSheetExpeditions } from './toSheetExpeditions';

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

function toSheetBestiary(state: SessionState): CharacterSheet['bestiary'] {
  const { bestiary, bestiaryStages, bestiaryKillsRequired } = state;

  return (
    bestiary && { kills: bestiary, stages: bestiaryStages, killsRequired: bestiaryKillsRequired }
  );
}

function toSheetHunt({ scenarioId, hunts, hunt: counted }: SessionState): CharacterSheet['hunt'] {
  const hunt = hunts?.find(({ id }) => id === scenarioId);
  if (!hunt) return null;

  const monsters = hunt.monsters.flatMap(({ bestiaryId, name, outfitId, outfitColors }) =>
    bestiaryId ? [{ id: bestiaryId, name, outfitId, outfitColors }] : [],
  );

  const tally =
    counted && counted.endedAt === null
      ? { kills: { ...counted.killsBySpecies }, countingSince: counted.countingSince }
      : null;

  return { name: hunt.name, monsters, tally };
}

/**
 * What the Character screen is told of a session: the one sent before while nothing in it
 * changed, and null while there is nothing to tell.
 */
export function toCharacterSheet(
  state: SessionState,
  sent: CharacterSheet | null,
  families: Record<string, string[]> = {},
): CharacterSheet | null {
  const { outfit, gold, statusIds } = state;
  if (!sent && !outfit && !state.inventory) return null;

  const sheet: CharacterSheet = {
    outfit,
    attributes: state.attributes,
    premiumEndsAt: state.premiumEndsAt,
    inventory: toSheetInventory(state),
    gold,
    twitchBonusIds: statusIds.filter((id) => id.startsWith('twitch-')).sort(),
    twitch: state.twitch,
    bestiary: toSheetBestiary(state),
    hunt: toSheetHunt(state),
    expeditions: toSheetExpeditions(state, families),
  };

  return sent && JSON.stringify(sent) === JSON.stringify(sheet) ? sent : sheet;
}
