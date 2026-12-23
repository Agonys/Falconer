/** The altars' perks as the game words them; `{value}` is what the altar says it gives. */
const PERKS: Record<string, { name: string; effect: string }> = {
  fury: { name: 'Fury', effect: '+{value}% damage dealt' },
  bulwark: { name: 'Bulwark', effect: '{value}% less damage taken' },
  'keen-eye': { name: 'Keen Eye', effect: '+{value}% critical hit chance' },
  thirst: { name: 'Thirst', effect: '+{value}% life leech' },
  siphon: { name: 'Siphon', effect: '+{value}% mana leech' },
  fortune: { name: 'Fortune', effect: '+{value}% loot chance' },
  greed: { name: 'Greed', effect: '+{value}% gold dropped' },
  wisdom: { name: 'Wisdom', effect: '+{value}% experience' },
  'second-wind': { name: 'Second Wind', effect: '+{value}% attack speed' },
  patience: { name: 'Patience', effect: 'Imbuements wear off {value}% slower' },
  mending: { name: 'Mending', effect: '+{value}% healing received' },
  vigor: { name: 'Vigor', effect: '+{value}% maximum health and mana' },
  diligence: { name: 'Diligence', effect: '+{value}% skill and magic level training' },
  'light-step': { name: 'Light Step', effect: '+{value}% movement speed' },
};

/** A perk the app doesn't know shows its id, and no effect. */
export function describePerk(
  perkId: string,
  value: number | null,
): { name: string; effect: string } {
  const perk = PERKS[perkId];
  if (!perk) return { name: perkId, effect: '' };

  return {
    name: perk.name,
    effect: value === null ? '' : perk.effect.replace('{value}', String(value)),
  };
}
