import type { CatalogAction } from '@shared/views/ActionBar';

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** `230 mana · 22s`, and a potion's restore; empty without the game's list. */
export function describeCost({ mana, cooldownMs, effect }: CatalogAction): string {
  return [
    mana !== undefined && `${mana} mana`,
    cooldownMs !== undefined && `${cooldownMs / 1000}s`,
    effect,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** `Druid only, level 300+, Wheel of Destiny: Blue stage 1`; empty when it asks nothing. */
export function describeRequirements(action: CatalogAction): string {
  const { vocations, level, magicLevel, wheel } = action;

  return [
    vocations?.length && `${vocations.map(capitalize).join(', ')} only`,
    level && `level ${level}+`,
    magicLevel && `magic level ${magicLevel}+`,
    wheel && `Wheel of Destiny: ${capitalize(wheel)} stage 1`,
  ]
    .filter(Boolean)
    .join(', ');
}
