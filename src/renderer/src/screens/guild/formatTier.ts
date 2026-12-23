const ROMAN_TIERS = ['—', 'I', 'II', 'III', 'IV', 'V'];

/** A guild's or an expedition's tier, as the game writes it: `III`. */
export function formatTier(tier: number): string {
  return ROMAN_TIERS[tier] ?? String(tier);
}
