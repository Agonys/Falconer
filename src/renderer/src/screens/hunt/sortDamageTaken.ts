import type { DamageTaken } from './describeDamageTaken';

/** natural: the game's order; the others: by how much the monster resists. */
export type ResistanceSort = 'natural' | 'resistant-first' | 'vulnerable-first';

/** The order a click on the sort button goes through. */
export const NEXT_RESISTANCE_SORT: Record<ResistanceSort, ResistanceSort> = {
  natural: 'resistant-first',
  'resistant-first': 'vulnerable-first',
  'vulnerable-first': 'natural',
};

/** Elements that take the same damage keep the game's order. */
export function sortDamageTaken(damageTaken: DamageTaken[], sort: ResistanceSort): DamageTaken[] {
  if (sort === 'natural') return damageTaken;

  const direction = sort === 'resistant-first' ? 1 : -1;

  return damageTaken.toSorted((first, second) => direction * (first.percent - second.percent));
}
