import type { Boss } from '@core/bosstiary/Bosstiary';
import { defineHandler } from '@core/messages/defineHandler';
import { isNoneRead } from '@core/messages/isNoneRead';
import { toOutfitColors } from '@core/messages/toOutfitColors';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toBoss(value: unknown): Boss | null {
  if (!isRecord(value)) return null;

  const { id, name, outfitId, outfitColors, outfitAddons } = value;
  const { kills, stars, nextStarAt, classification, pattern } = value;
  if (!isString(id) || !isString(name) || !isFiniteNumber(outfitId)) return null;
  if (!isFiniteNumber(kills) || !isFiniteNumber(stars)) return null;

  return {
    id,
    name,
    outfitId,
    outfitColors: toOutfitColors(outfitColors),
    outfitAddons: isFiniteNumber(outfitAddons) ? outfitAddons : 0,
    kills,
    stars,
    nextStarAt: isFiniteNumber(nextStarAt) ? nextStarAt : null,
    classification: isFiniteNumber(classification) ? classification : 1,
    defaultStars: isFiniteNumber(pattern) ? pattern : 0,
  };
}

/** The answer to `bosstiary-request` and to `bosstiary-pattern`: every boss, each time. */
export const bosstiary = defineHandler('bosstiary', (message, state) => {
  const { points, killsTotal, bosses } = message;
  if (!isFiniteNumber(points) || !isFiniteNumber(killsTotal) || !Array.isArray(bosses))
    return false;

  const read = bosses.flatMap((value) => toBoss(value) ?? []);
  state.bosstiary = { points, kills: killsTotal, bosses: read };
  if (isNoneRead(bosses, read)) return false;
});
