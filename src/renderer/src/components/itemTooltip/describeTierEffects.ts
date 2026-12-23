import type { StatRow } from './describeStats';

/** The forge's perk per slot; its chance in percent is a·tier² + b·tier + c, as the game's. */
const TIER_PERKS: Record<string, { name: string; a: number; b: number; c: number }> = {
  weapon: { name: 'Onslaught', a: 0.05, b: 0.4, c: 0.05 },
  armor: { name: 'Ruse', a: 0.0307576, b: 0.440697, c: 0.026 },
  helmet: { name: 'Momentum', a: 0.05, b: 1.9, c: 0.05 },
  legs: { name: 'Transcendence', a: 0.0127, b: 0.107, c: 0.0073 },
  boots: { name: 'Amplification', a: 0.4, b: 1.7, c: 0.4 },
};

/** What an item's forge tier gives; nothing for a slot the forge gives no perk. */
export function describeTierEffects(slot: string, tier: number): StatRow[] {
  const perk = TIER_PERKS[slot];
  if (!perk || tier <= 0) return [];

  const chance = Math.round((perk.a * tier * tier + perk.b * tier + perk.c) * 100) / 100;
  const rows: StatRow[] = [{ label: perk.name, value: `${chance}%` }];
  if (slot === 'weapon') rows.push({ label: 'Damage', value: `+${2 * tier}%` });
  if (slot === 'armor' || slot === 'legs') {
    rows.push({ label: 'Physical protection', value: `+${2 * tier}%` });
    rows.push({ label: 'Magic protection', value: `+${tier}%` });
  }

  return rows;
}
