/** Theme colours that aren't a rarity's, written out for Tailwind to find. */
const BADGE_CLASSES = [
  'bg-mode-regular/20 text-mode-regular',
  'bg-experience/20 text-experience',
  'bg-stamina/20 text-stamina',
  'bg-twitch/25 text-ink',
  'bg-capacity/20 text-capacity',
  'bg-forge-dust/20 text-forge-dust',
];

export interface CharacterBadge {
  initial: string;
  classes: string;
}

/** A letter and a colour per character, by its place in the list. */
export function badgeOf(name: string, names: readonly string[]): CharacterBadge {
  const index = Math.max(0, names.indexOf(name));

  return {
    initial: name.charAt(0).toUpperCase(),
    classes: BADGE_CLASSES[index % BADGE_CLASSES.length] ?? '',
  };
}
