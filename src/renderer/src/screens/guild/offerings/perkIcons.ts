import { itemIconUrl, spellIconUrl } from '@renderer/library/iconUrls';

/** The item the game draws a perk with. */
const PERK_ITEM_IDS: Record<string, number> = {
  fury: 3288,
  bulwark: 3420,
  fortune: 34109,
  greed: 3031,
  wisdom: 10217,
  patience: 9660,
  'light-step': 3079,
  vigor: 23374,
  diligence: 28552,
};

/** The spell whose picture it uses for the others. */
const PERK_SPELL_IDS: Record<string, string> = {
  mending: 'ultimate-healing',
  'second-wind': 'front-sweep',
};

/** null: the game has a picture of its own for it, which our library doesn't read. */
export function perkIconUrl(perkId: string): string | null {
  if (PERK_ITEM_IDS[perkId]) return itemIconUrl(PERK_ITEM_IDS[perkId]);

  return PERK_SPELL_IDS[perkId] ? spellIconUrl(PERK_SPELL_IDS[perkId]) : null;
}
