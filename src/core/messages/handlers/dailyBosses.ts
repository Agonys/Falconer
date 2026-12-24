import type { DailyBoss } from '@core/bosses/DailyBosses';
import { dailyBossName } from '@core/bosses/dailyBossName';
import { defineHandler } from '@core/messages/defineHandler';
import { toOutfitColors } from '@core/messages/toOutfitColors';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toDailyBoss(value: unknown): DailyBoss | null {
  if (!isRecord(value)) return null;

  const { bossId, outfitId, outfitColors, outfitAddons, locked, availableInMs } = value;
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

/**
 * One boss's open rooms, whole each time. Only read once the player asked for them (main empties
 * the counts then): before that, a boss without one wouldn't mean it has no rooms.
 */
export const dailyBossRooms = defineHandler('daily-boss-rooms', (message, state) => {
  const { bossId, rooms } = message;
  if (!state.dailyBossRooms || !isString(bossId) || !Array.isArray(rooms)) return;

  const count = rooms.filter((room) => !isChainRoom(room)).length;
  state.dailyBossRooms = { ...state.dailyBossRooms, [bossId]: count };
});
