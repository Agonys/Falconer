import type { ImbuementOffer } from '@shared/views/Imbuing';
import type { ImbuingItem } from './listImbuingItems';

/** One imbuement in its tiers, as far as the item takes them. */
export interface ImbuementLine {
  /** `void`: an offer's id without its tier. */
  id: string;
  /** `Void`. */
  name: string;
  tiers: ImbuementOffer[];
}

export function lineOf(imbuementId: string): string {
  return imbuementId.replace(/-\d+$/, '');
}

/**
 * What an empty slot of the item can take, by the game's rules: a category the item names, up to
 * its highest tier, and none it already holds.
 */
export function listImbuementLines(
  offers: ImbuementOffer[],
  { item, slots }: ImbuingItem,
): ImbuementLine[] {
  const maxTiers = new Map(item.imbuable?.map(({ category, maxTier }) => [category, maxTier]));
  const heldIds = new Set(slots.flatMap((imbuement) => (imbuement ? [imbuement.id] : [])));
  const held = new Set(offers.filter(({ id }) => heldIds.has(id)).map(({ category }) => category));
  const lines = new Map<string, ImbuementLine>();

  for (const offer of offers) {
    if (held.has(offer.category) || offer.tier > (maxTiers.get(offer.category) ?? 0)) continue;

    const id = lineOf(offer.id);
    const line = lines.get(id) ?? { id, name: offer.name.replace(/^\S+\s/, ''), tiers: [] };
    line.tiers.push(offer);
    lines.set(id, line);
  }

  return [...lines.values()];
}
