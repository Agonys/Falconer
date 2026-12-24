/** How many Bosstiary stars can be lit. */
export const STAR_CHOICES = [1, 2, 3];

/** The game's own prices: the messages say none. */
const POINTS = [5, 10, 15];
/** By the boss's classification, 1 to 4. */
const GOLD = [
  [20_000, 55_000, 100_000],
  [50_000, 135_000, 250_000],
  [90_000, 240_000, 450_000],
  [150_000, 400_000, 750_000],
];

/** A choice of the room's Bosstiary dropdown, for one of `STAR_CHOICES`. */
export function describeStarChoice(classification: number, stars: number): string {
  const gold = (GOLD[classification - 1] ?? GOLD[0])?.[stars - 1] ?? 0;
  const price = gold >= 1_000_000 ? `${+(gold / 1e6).toFixed(2)}M` : `${Math.round(gold / 1000)}k`;

  return `${'★'.repeat(stars)} ${POINTS[stars - 1]} pts · ${price}`;
}
