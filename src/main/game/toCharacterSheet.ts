import { findDispatchReach } from '@core/dispatch/dispatchMessages';
import type { CarriedItem, SessionState } from '@core/session/SessionState';
import type { CharacterSheet, SheetItem } from '@shared/views/CharacterSheet';
import { toSheetExpeditions } from './toSheetExpeditions';

type ItemState = Pick<
  SessionState,
  'itemValues' | 'analyzerValues' | 'imbuementMaterialIds' | 'creatureProductIds'
>;

/** As the game's tooltip: an imbuement's material isn't also called a creature product. */
function findMaterial(itemId: number, state: ItemState): SheetItem['material'] {
  if (state.imbuementMaterialIds.includes(itemId)) return 'imbuement';

  return state.creatureProductIds.includes(itemId) ? 'creature' : undefined;
}

function toSheetItem(item: CarriedItem | null, state: ItemState): SheetItem | null {
  if (!item) return null;

  const { npc, auction } = state.itemValues;

  return {
    ...item,
    npcValue: npc[item.itemId],
    auctionValue: auction[item.itemId],
    analyzerValue: state.analyzerValues[item.itemId],
    material: findMaterial(item.itemId, state),
  };
}

/** The items with their prices, only those carried: the game's price lists are thousands long. */
function toSheetInventory(state: SessionState): CharacterSheet['inventory'] {
  const { inventory } = state;
  if (!inventory) return null;

  const price = (item: CarriedItem | null) => toSheetItem(item, state);

  return {
    equipment: Object.fromEntries(
      Object.entries(inventory.equipment).map(([slot, item]) => [slot, price(item)]),
    ),
    backpack: inventory.backpack.map(price),
    satchel: inventory.satchel.map(price),
  };
}

function toSheetDispatch(state: SessionState): CharacterSheet['dispatch'] {
  const { dispatch, scenarioId, hunts, isPremium, guild } = state;
  const huntIds = hunts?.map(({ id }) => id) ?? [];

  return {
    ...dispatch,
    reach: findDispatchReach(scenarioId, huntIds),
    isPremium,
    isInGuild: guild !== null,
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
    dispatch: toSheetDispatch(state),
    gold,
    twitchBonusIds: statusIds.filter((id) => id.startsWith('twitch-')).sort(),
    twitch: state.twitch,
    bestiary: toSheetBestiary(state),
    hunt: toSheetHunt(state),
    expeditions: toSheetExpeditions(state, families),
  };

  return sent && JSON.stringify(sent) === JSON.stringify(sheet) ? sent : sheet;
}
