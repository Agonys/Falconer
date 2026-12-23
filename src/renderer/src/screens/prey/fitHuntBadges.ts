/** As many badges, one under the other, as are no taller than the monster's details beside them. */
const MAX_BADGES = 4;

/** Which names get a badge; the rest are counted in a "+x" one, which takes a place itself. */
export function fitHuntBadges(names: string[]): { shown: string[]; hidden: string[] } {
  if (names.length <= MAX_BADGES) return { shown: names, hidden: [] };

  return { shown: names.slice(0, MAX_BADGES - 1), hidden: names.slice(MAX_BADGES - 1) };
}
