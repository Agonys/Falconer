import type { DailyBoss } from '@core/bosses/DailyBosses';
import type { DailyBossRoomListing, DailyBossRoomMember } from '@core/bosses/DailyBossRoom';
import { dailyBossName } from '@core/bosses/dailyBossName';
import { defineHandler } from '@core/messages/defineHandler';
import { toLootRarity } from '@core/messages/toLootRarity';
import { toOutfitColors } from '@core/messages/toOutfitColors';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** Their doors count one total, not each species: the messages don't say which do. */
const KILL_TOTAL_BOSS_IDS = ['oberon', 'scarlettEtzel'];

function toList<T>(value: unknown, toEntry: (entry: unknown) => T | null): T[] {
  return Array.isArray(value) ? value.flatMap((entry) => toEntry(entry) ?? []) : [];
}

function toSpecies(value: unknown): DailyBoss['species'][number] | null {
  if (!isRecord(value) || !isString(value.name) || !isFiniteNumber(value.kills)) return null;

  return { name: value.name, kills: value.kills };
}

function toLoot(value: unknown): DailyBoss['loot'][number] | null {
  if (!isRecord(value)) return null;

  const { itemId, name } = value;
  const rarity = toLootRarity(value.rarity);
  if (!isFiniteNumber(itemId) || !isString(name) || !rarity) return null;

  return { itemId, name, rarity };
}

function toKey(value: unknown): DailyBoss['key'] {
  if (!isRecord(value) || !isString(value.name)) return null;

  const { name, held, access, trophy } = value;

  return {
    name,
    held: isFiniteNumber(held) ? held : 0,
    hasAccess: access === true,
    trophy: isString(trophy) ? trophy : null,
  };
}

function toDailyBoss(value: unknown): DailyBoss | null {
  if (!isRecord(value)) return null;

  const { bossId, outfitId, outfitColors, outfitAddons, locked, availableInMs } = value;
  const { minLevel, kills, killsRequired, species, key, bossesMissing, loot } = value;
  if (!isString(bossId) || !isFiniteNumber(outfitId)) return null;
  if (locked !== null && !isString(locked)) return null;

  return {
    id: bossId,
    name: dailyBossName(bossId),
    outfitId,
    outfitColors: toOutfitColors(outfitColors),
    outfitAddons: isFiniteNumber(outfitAddons) ? outfitAddons : 0,
    locked,
    availableAt: isFiniteNumber(availableInMs) ? Date.now() + availableInMs : null,
    minLevel: isFiniteNumber(minLevel) ? minLevel : 0,
    killsRequired: isFiniteNumber(killsRequired) ? killsRequired : 0,
    kills: isFiniteNumber(kills) ? kills : 0,
    isKillTotal: KILL_TOTAL_BOSS_IDS.includes(bossId),
    species: toList(species, toSpecies),
    key: toKey(key),
    bossesMissing: toList(bossesMissing, (name) => (isString(name) ? name : null)),
    loot: toList(loot, toLoot),
  };
}

function toBoosted(value: unknown): { bossId: string; endsAt: number } | null {
  if (!isRecord(value)) return null;

  const { bossId, endsInMs } = value;
  if (!isString(bossId) || !isFiniteNumber(endsInMs)) return null;

  return { bossId, endsAt: Date.now() + endsInMs };
}

/** A room that runs several bosses in a row: the game counts it under none of them. */
function isChainRoom(room: unknown): boolean {
  if (!isRecord(room)) return false;

  const { itinerary, sequence, finalHunt } = room;

  return (
    (Array.isArray(itinerary) && itinerary.length > 1) ||
    (Array.isArray(sequence) && sequence.length > 0) ||
    finalHunt !== undefined
  );
}

/** The daily bosses, sent after `daily-boss-open` (and at times by itself). */
export const dailyBossStatus = defineHandler('daily-boss-status', (message, state) => {
  const { boosted, bosses } = message;
  if (!Array.isArray(bosses)) return;

  state.dailyBosses = {
    boosted: toBoosted(boosted),
    bosses: bosses.flatMap((value) => toDailyBoss(value) ?? []),
  };
});

function toMember(value: unknown): DailyBossRoomMember | null {
  if (!isRecord(value)) return null;

  const { characterId, name, level, vocation, ready } = value;
  if (!isFiniteNumber(characterId) || !isString(name)) return null;
  if (!isFiniteNumber(level) || !isString(vocation)) return null;

  return { characterId, name, level, vocation, isReady: ready === true };
}

function toListing(value: unknown): DailyBossRoomListing | null {
  if (!isRecord(value) || isChainRoom(value)) return null;

  const { roomId, hostId, locked } = value;
  if (!isString(roomId) || !isFiniteNumber(hostId)) return null;

  const members = toList(value.members, toMember);
  const host = members.find(({ characterId }) => characterId === hostId);

  return {
    roomId,
    hostName: host?.name ?? '',
    vocations: members.map(({ vocation }) => vocation),
    hasPassword: locked === true,
  };
}

/**
 * One boss's open rooms, whole each time. Only read once the player asked for them (main empties
 * them then): before that, a boss without one wouldn't mean it has no rooms.
 */
export const dailyBossRooms = defineHandler('daily-boss-rooms', (message, state) => {
  const { bossId, rooms } = message;
  if (!state.dailyBossRooms || !isString(bossId) || !Array.isArray(rooms)) return;

  state.dailyBossRooms = { ...state.dailyBossRooms, [bossId]: toList(rooms, toListing) };
});

/** The room the character is in, whole each time; null once it's in none. */
export const dailyBossRoom = defineHandler('daily-boss-room', (message, state) => {
  const { room, youId } = message;
  if (room === null) {
    state.dailyBossRoom = null;
    return;
  }
  if (!isRecord(room) || !isFiniteNumber(youId)) return;

  const { roomId, bossId, isPublic, hostId, members } = room;
  if (!isString(roomId) || !isString(bossId) || !isFiniteNumber(hostId)) return;

  state.dailyBossRoom = {
    roomId,
    bossId,
    isPublic: isPublic === true,
    hostId,
    youId,
    members: toList(members, toMember),
  };
  state.dailyBossRefusal = null;
});

export const dailyBossRefused = defineHandler('daily-boss-refused', (message, state) => {
  const { reason, name } = message;
  if (!isString(reason)) return;

  state.dailyBossRefusal = { reason, name: isString(name) ? name : null };
});
