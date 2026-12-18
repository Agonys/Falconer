import type { OutfitColors } from '@core/session/SessionState';
import { isFiniteNumber, isRecord } from '@core/utils/validators';

/** A message's `outfitColors`; null when absent or wrong. */
export function toOutfitColors(value: unknown): OutfitColors | null {
  if (!isRecord(value)) return null;

  const { head, body, legs, feet } = value;
  if (
    !isFiniteNumber(head) ||
    !isFiniteNumber(body) ||
    !isFiniteNumber(legs) ||
    !isFiniteNumber(feet)
  )
    return null;

  return { head, body, legs, feet };
}
