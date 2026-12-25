import type { DailyBoss } from '@core/bosses/DailyBosses';
import type { DailyBossRoomListing, DailyBossRoomMember } from '@core/bosses/DailyBossRoom';
import { dailyBossName } from '@core/bosses/dailyBossName';
import { dailyBossRoomSeats } from '@core/bosses/dailyBossRoomSeats';
import { dailyBossSeats } from '@core/bosses/dailyBossSeats';
import { followStartCall } from '@core/bosses/followStartCall';
import { defineHandler } from '@core/messages/defineHandler';
import { isNoneRead } from '@core/messages/isNoneRead';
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

  const { classification, stars } = value;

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
    classification: isFiniteNumber(classification) ? classification : 1,
    stars: isFiniteNumber(stars) ? stars : 0,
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
  const { boosted, bosses, bossPoints } = message;
  if (!Array.isArray(bosses)) return false;

  const read = bosses.flatMap((value) => toDailyBoss(value) ?? []);
  state.dailyBosses = {
    boosted: toBoosted(boosted),
    bossPoints: isFiniteNumber(bossPoints) ? bossPoints : 0,
    bosses: read,
  };
  if (isNoneRead(bosses, read)) return false;
});

function toMember(value: unknown, bossId: string): DailyBossRoomMember | null {
  if (!isRecord(value)) return null;

  const { characterId, name, level, vocation, ready } = value;
  if (!isFiniteNumber(characterId) || !isString(name)) return null;
  if (!isFiniteNumber(level) || !isString(vocation)) return null;

  const { bossStars, lock, cursed } = value;
  const stars = isRecord(bossStars) ? bossStars[bossId] : null;

  return {
    characterId,
    name,
    level,
    vocation,
    isReady: ready === true,
    stars: isFiniteNumber(stars) ? stars : 0,
    lock: isString(lock) ? lock : null,
    isCursed: Array.isArray(cursed) && cursed.includes(bossId),
  };
}

function toListing(value: unknown, bossId: string): DailyBossRoomListing | null {
  if (!isRecord(value) || isChainRoom(value)) return null;

  const { roomId, hostId, locked } = value;
  if (!isString(roomId) || !isFiniteNumber(hostId)) return null;

  const members = toList(value.members, (member) => toMember(member, bossId));
  const host = members.find(({ characterId }) => characterId === hostId);

  return {
    roomId,
    hostName: host?.name ?? '',
    vocations: members.map(({ vocation }) => vocation),
    seats: dailyBossSeats(bossId),
    hasPassword: locked === true,
  };
}

/**
 * One boss's open rooms, whole each time. Only read once the player asked for them (main empties
 * them then): before that, a boss without one wouldn't mean it has no rooms.
 */
export const dailyBossRooms = defineHandler('daily-boss-rooms', (message, state) => {
  const { bossId, rooms } = message;
  if (!isString(bossId) || !Array.isArray(rooms)) return false;
  if (!state.dailyBossRooms) return;

  state.dailyBossRooms = {
    ...state.dailyBossRooms,
    [bossId]: toList(rooms, (room) => toListing(room, bossId)),
  };
});

/** The room the character is in, whole each time; null once it's in none. */
export const dailyBossRoom = defineHandler('daily-boss-room', (message, state) => {
  const { room, youId, departing } = message;
  if (room === null) {
    state.dailyBossRoom = null;
    state.dailyBossStartCall = null;
    state.dailyBossChat = [];
    return;
  }
  if (!isRecord(room) || !isFiniteNumber(youId)) return false;

  const { roomId, bossId, isPublic, locked, hostId, members } = room;
  if (!isString(roomId) || !isString(bossId) || !isFiniteNumber(hostId)) return false;

  const previous = state.dailyBossRoom;
  const next = {
    roomId,
    bossId,
    isPublic: isPublic === true,
    hasPassword: locked === true,
    isDeparting: departing === true,
    seats: dailyBossRoomSeats(bossId, room),
    hostId,
    youId,
    members: toList(members, (member) => toMember(member, bossId)),
  };
  state.dailyBossRoom = next;
  state.dailyBossStartCall = followStartCall(state.dailyBossStartCall, previous, next);
  // In the room that asked: the invitation is answered, here or anywhere else.
  if (state.dailyBossInvite?.roomId === roomId) state.dailyBossInvite = null;
  state.dailyBossRefusal = null;
});

export const dailyBossInvited = defineHandler('daily-boss-invited', (message, state) => {
  const { roomId, bossId, fromName, expiresInMs } = message;
  if (!isString(roomId) || !isString(bossId) || !isString(fromName)) return false;
  if (!isFiniteNumber(expiresInMs)) return false;

  const raisedAt = Date.now();
  const expiresAt = raisedAt + expiresInMs;
  state.dailyBossInvite = { roomId, bossId, fromName, expiresAt, raisedAt };
});

/** As many lines of a room's chat as the game keeps. */
const ROOM_CHAT_MAX_LINES = 30;

/** One line of the room's chat; they go with the room. */
export const dailyBossChat = defineHandler('daily-boss-chat', (message, state) => {
  const { from, text } = message;
  if (!isString(from) || !isString(text)) return false;

  state.dailyBossChat = [...state.dailyBossChat, { from, text }].slice(-ROOM_CHAT_MAX_LINES);
});

export const dailyBossRefused = defineHandler('daily-boss-refused', (message, state) => {
  const { reason, name } = message;
  if (!isString(reason)) return false;

  state.dailyBossRefusal = { reason, name: isString(name) ? name : null };
});
