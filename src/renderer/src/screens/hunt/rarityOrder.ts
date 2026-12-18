import type { LootRarity } from '@shared/views/HuntSummary';

/** From the most to the least common, as the game's Cyclopedia lists them. */
export const RARITY_ORDER: readonly LootRarity[] = [
  'common',
  'uncommon',
  'semi-rare',
  'rare',
  'very-rare',
];
