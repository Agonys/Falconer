import type { PreyBonus } from '@shared/views/Prey';

/** Our own words for the game's four boosts. */
const BOOSTS: Record<string, { label: string; describe(percent: number, name: string): string }> = {
  damage: {
    label: 'Damage boost',
    describe: (percent, name) => `Your attacks hit ${name} ${percent}% harder.`,
  },
  defense: {
    label: 'Damage reduction',
    describe: (percent, name) => `Attacks from ${name} hurt you ${percent}% less.`,
  },
  experience: {
    label: 'Experience boost',
    describe: (percent, name) => `Killing ${name} gives you ${percent}% more experience.`,
  },
  loot: {
    label: 'Better loot',
    describe: (percent, name) =>
      `Each ${name} killed has a ${percent}% chance of rolling loot twice.`,
  },
};

export function describePreyBonus(
  bonus: PreyBonus,
  monsterName: string | null,
): { label: string; value: string; description: string } {
  const value = `+${bonus.percent}%`;
  const name = monsterName ?? 'your prey';
  const boost = BOOSTS[bonus.type];
  // A boost the game added after this was written: its own name for it.
  if (!boost) return { label: bonus.type, value, description: '' };

  return { label: boost.label, value, description: boost.describe(bonus.percent, name) };
}
