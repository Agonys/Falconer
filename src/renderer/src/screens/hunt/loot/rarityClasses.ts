import type { LootRarity } from '@shared/views/HuntSummary';

/** Each rarity's text and border colour, written out for Tailwind to find. */
export const RARITY_CLASSES: Record<LootRarity, { text: string; border: string }> = {
  common: { text: 'text-rarity-common', border: 'border-rarity-common' },
  uncommon: { text: 'text-rarity-uncommon', border: 'border-rarity-uncommon' },
  'semi-rare': { text: 'text-rarity-semi-rare', border: 'border-rarity-semi-rare' },
  rare: { text: 'text-rarity-rare', border: 'border-rarity-rare' },
  'very-rare': { text: 'text-rarity-very-rare', border: 'border-rarity-very-rare' },
};
