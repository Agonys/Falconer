import type { Outfit, OutfitColors } from '@core/session/SessionState';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

function readColors(colors: unknown): OutfitColors | null {
  if (!isRecord(colors)) return null;

  const { head, body, legs, feet } = colors;
  if (!isFiniteNumber(head) || !isFiniteNumber(body)) return null;
  if (!isFiniteNumber(legs) || !isFiniteNumber(feet)) return null;

  return { head, body, legs, feet };
}

/** A creature's look: `creature-appear` and `creature-outfit` name the parts differently. */
export function readOutfit(
  outfitId: unknown,
  colors: unknown,
  addons: unknown,
  mountId: unknown,
): Outfit | null {
  if (!isFiniteNumber(outfitId)) return null;

  return {
    outfitId,
    colors: readColors(colors),
    addons: isFiniteNumber(addons) ? addons : 0,
    mountId: isFiniteNumber(mountId) && mountId > 0 ? mountId : null,
  };
}
