import type { HuntSummary } from '@shared/views/HuntSummary';

/** A hunt of the catalog; without the fields given, an empty one nobody has a record in. */
export function createHuntSummary(fields: Partial<HuntSummary> = {}): HuntSummary {
  return {
    id: 'hunt',
    name: 'Hunt',
    description: '',
    monsters: [],
    portraitIndex: 0,
    loot: [],
    tiers: [],
    bests: { solo: null, party: null },
    ...fields,
  };
}
