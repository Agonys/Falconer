import { isDeepStrictEqual } from 'node:util';
import { dailyBossName } from '@core/bosses/dailyBossName';
import type { AccountChestState } from '@core/depot/AccountChestState';
import {
  CHEST_SLOT_COUNT,
  chestExpansionPrice,
  chestGoldCapacity,
  chestSlotPrice,
} from '@core/depot/accountChestPrices';
import { findDispatchReach } from '@core/dispatch/dispatchMessages';
import { isHunting } from '@core/prey/isHunting';
import type { CarriedItem, SessionState } from '@core/session/SessionState';
import { isInTown } from '@core/training/isInTown';
import type { CharacterSheet, SheetChest, SheetItem } from '@shared/views/CharacterSheet';
import { findMaterial } from '@shared/views/findMaterial';
import { toSheetExpeditions } from './toSheetExpeditions';
import { toSheetMonsters } from './toSheetMonsters';
import { toSheetRouteMonsters } from './toSheetRouteMonsters';

type ItemState = Pick<
  SessionState,
  | 'itemValues'
  | 'analyzerValues'
  | 'lootDestinations'
  | 'imbuementMaterialIds'
  | 'creatureProductIds'
  | 'itemRequirements'
>;

function toSheetItem(item: CarriedItem | null, state: ItemState): SheetItem | null {
  if (!item) return null;

  const { kindId } = item;
  const { npc, auction } = state.itemValues;

  return {
    ...item,
    npcValue: npc[kindId],
    auctionValue: auction[kindId],
    analyzerValue: state.analyzerValues[kindId],
    lootDestination: state.lootDestinations[kindId],
    material: findMaterial(kindId, state),
    requirement: state.itemRequirements[kindId],
  };
}

/** A worn item with a duration loses it while its character hunts. */
function toWornItem(item: CarriedItem | null, state: SessionState): SheetItem | null {
  const sheetItem = toSheetItem(item, state);
  if (!sheetItem?.duration || !isHunting(state.scenarioId)) return sheetItem;

  return { ...sheetItem, isRunningDown: true };
}

/** The items with their prices, only those carried: the game's price lists are thousands long. */
function toSheetInventory(state: SessionState): CharacterSheet['inventory'] {
  const { inventory } = state;
  if (!inventory) return null;

  const price = (item: CarriedItem | null) => toSheetItem(item, state);

  return {
    equipment: Object.fromEntries(
      Object.entries(inventory.equipment).map(([slot, item]) => [slot, toWornItem(item, state)]),
    ),
    backpack: inventory.backpack.map(price),
    satchel: inventory.satchel.map(price),
  };
}

function toSheetChest(chest: AccountChestState, state: ItemState): SheetChest {
  const { gold, goldPhase, slots, piles, isBusy } = chest;
  const phase = goldPhase + 1;
  const price = chestExpansionPrice(phase);

  return {
    gold,
    goldCapacity: chestGoldCapacity(goldPhase),
    goldExpansion: price === null ? null : { phase, capacity: chestGoldCapacity(phase), price },
    slotCount: slots,
    totalSlotCount: CHEST_SLOT_COUNT,
    nextSlotPrice: chestSlotPrice(slots + 1),
    piles: piles.flatMap(({ id, item }) => {
      const sheetItem = toSheetItem(item, state);

      return sheetItem ? [{ id, item: sheetItem }] : [];
    }),
    isBusy,
  };
}

function toSheetDepot(state: SessionState): CharacterSheet['depot'] {
  const { depot } = state;

  return (
    depot && {
      ...depot,
      slots: depot.slots?.map((item) => toSheetItem(item, state)) ?? null,
      chest: depot.chest && toSheetChest(depot.chest, state),
    }
  );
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
  const { bestiary, bestiaryStages, bestiaryKillsRequired, bestiaryProgress } = state;
  const { bestiaryUnlockAnswer } = state;

  return (
    bestiary && {
      kills: bestiary,
      stages: bestiaryStages,
      killsRequired: bestiaryKillsRequired,
      progress: bestiaryProgress,
      unlockAnswer: bestiaryUnlockAnswer,
    }
  );
}

function toSheetDailyBosses({
  dailyBosses,
  dailyBossRooms: rooms,
  hunts,
}: SessionState): CharacterSheet['dailyBosses'] {
  if (!dailyBosses || !rooms) return null;

  const looks = new Map(
    hunts
      ?.flatMap(({ monsters }) => monsters)
      .map(({ name, outfitId, outfitColors }) => [name, { outfitId, outfitColors }]),
  );
  const bosses = dailyBosses.bosses.map((boss) => ({
    ...boss,
    species: boss.species.map((entry) => ({ ...entry, look: looks.get(entry.name) ?? null })),
  }));

  const { boosted, bossPoints } = dailyBosses;

  return { boosted, bossPoints, bosses, rooms };
}

function toSheetBossRoom({
  dailyBossRoom: room,
  dailyBossChat,
  dailyBosses,
}: SessionState): CharacterSheet['bossEntry']['room'] {
  if (!room) return null;

  const { bossId, youId, hostId, isPublic, hasPassword, isDeparting, seats, members } = room;
  const boss = dailyBosses?.bosses.find(({ id }) => id === bossId);

  return {
    bossId,
    bossName: dailyBossName(bossId),
    look: boss
      ? {
          outfitId: boss.outfitId,
          outfitColors: boss.outfitColors,
          outfitAddons: boss.outfitAddons,
        }
      : null,
    youId,
    hostId,
    isPublic,
    hasPassword,
    isDeparting,
    seats,
    members,
    chat: dailyBossChat,
    bosstiary:
      dailyBosses && boss
        ? {
            unlocked: boss.stars,
            classification: boss.classification,
            points: dailyBosses.bossPoints,
          }
        : null,
  };
}

function toSheetBossInvite({
  dailyBossInvite: invite,
}: SessionState): CharacterSheet['bossEntry']['invite'] {
  if (!invite) return null;

  const { bossId, fromName, expiresAt, raisedAt } = invite;

  return { bossName: dailyBossName(bossId), fromName, expiresAt, raisedAt };
}

function toSheetBossEntry(state: SessionState): CharacterSheet['bossEntry'] {
  return {
    isInTown: isInTown(state.scenarioId),
    staminaMs: state.progress?.staminaMs ?? null,
    room: toSheetBossRoom(state),
    invite: toSheetBossInvite(state),
    startCall: state.dailyBossStartCall && {
      change: state.dailyBossStartCall.change,
      raisedAt: state.dailyBossStartCall.raisedAt,
    },
    refusal: state.dailyBossRefusal,
  };
}

function toSheetHunt({ scenarioId, hunts, hunt: counted }: SessionState): CharacterSheet['hunt'] {
  const hunt = hunts?.find(({ id }) => id === scenarioId);
  if (!hunt) return null;

  const monsters = toSheetMonsters(hunt.monsters);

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
    depot: toSheetDepot(state),
    imbuementMaterialIds: state.imbuementMaterialIds,
    creatureProductIds: state.creatureProductIds,
    gold,
    twitchBonusIds: statusIds.filter((id) => id.startsWith('twitch-')).sort(),
    twitch: state.twitch,
    bestiary: toSheetBestiary(state),
    bosstiary: state.bosstiary,
    dailyBosses: toSheetDailyBosses(state),
    bossEntry: toSheetBossEntry(state),
    hunt: toSheetHunt(state),
    routeMonsters: toSheetRouteMonsters(state),
    expeditions: toSheetExpeditions(state, families),
  };

  // Many times faster than comparing two JSON texts of a sheet this large.
  return sent && isDeepStrictEqual(sent, sheet) ? sent : sheet;
}
