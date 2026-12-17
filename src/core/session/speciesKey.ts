/**
 * A monster's name as the bestiary keys it: `Cobra Scout` → `cobraScout`, `Son of Verminor` →
 * `sonOfVerminor`.
 */
export function speciesKey(name: string): string {
  const [first = '', ...rest] = name.split(/[^A-Za-z0-9]+/).filter(Boolean);

  return (
    first.toLowerCase() +
    rest.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join('')
  );
}

/** Small words the game writes in lower case inside a name. */
const SMALL_WORDS = new Set(['of', 'the', 'and']);

/**
 * A bestiary species as a name, for one we never saw: `cobraScout` → `Cobra Scout`,
 * `sonOfVerminor` → `Son of Verminor`.
 */
export function speciesName(species: string): string {
  return species
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(' ')
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && SMALL_WORDS.has(lower)) return lower;

      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}
