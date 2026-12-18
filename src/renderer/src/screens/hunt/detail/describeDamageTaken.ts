/** The game's order: down its left column, then its right. */
const ELEMENTS = [
  ['physical', 'Physical'],
  ['earth', 'Earth'],
  ['ice', 'Ice'],
  ['death', 'Death'],
  ['fire', 'Fire'],
  ['energy', 'Energy'],
  ['holy', 'Holy'],
  ['lifedrain', 'Life Drain'],
] as const;

export interface DamageTaken {
  element: string;
  label: string;
  /** 100 is normal damage. */
  percent: number;
}

/** The game's `elements` are what a monster resists: -10 means it takes 110% of that damage. */
export function describeDamageTaken(elements: Record<string, number>): DamageTaken[] {
  return ELEMENTS.map(([element, label]) => ({
    element,
    label,
    percent: 100 - (elements[element] ?? 0),
  }));
}
