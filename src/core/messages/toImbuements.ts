import type { Imbuement } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** One of a carried item's `imbuements`; null without its place, id and name. */
function toImbuement(imbuement: unknown): Imbuement | null {
  if (!isRecord(imbuement)) return null;

  const { slot, id, name, tier, description, remainingMs, totalMs } = imbuement;
  if (!isFiniteNumber(slot) || !isString(id) || !isString(name)) return null;

  return {
    slot,
    id,
    name,
    tier: isFiniteNumber(tier) ? tier : 0,
    description: isString(description) ? description : '',
    remainingMs: isFiniteNumber(remainingMs) ? remainingMs : 0,
    totalMs: isFiniteNumber(totalMs) ? totalMs : 0,
  };
}

/** What an item of the inventory messages is imbued with. */
export function toImbuements(value: unknown): Imbuement[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((imbuement) => toImbuement(imbuement) ?? []);
}

/** An item's `imbuable`: the categories it takes. */
export function toImbuable(value: unknown): { category: string; maxTier: number }[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (!isRecord(entry)) return [];

    const { category, maxTier } = entry;

    return isString(category) && isFiniteNumber(maxTier) ? [{ category, maxTier }] : [];
  });
}
