/** The game's names for the three powers, in order. */
export const TIER_NAMES = ['Basic', 'Intricate', 'Powerful'];

export function nameTier(tier: number): string {
  return TIER_NAMES[tier - 1] ?? `Tier ${tier}`;
}
