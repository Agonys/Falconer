import type { LootRarity } from '@core/session/SessionState';

const RARITIES: readonly string[] = ['common', 'uncommon', 'semi-rare', 'rare', 'very-rare'];

export function toLootRarity(value: unknown): LootRarity | null {
  return typeof value === 'string' && RARITIES.includes(value) ? (value as LootRarity) : null;
}
