import type { HuntMonster } from '@shared/views/HuntSummary';

/** A monster of a hunt; without the fields given, one not in the bestiary. */
export function createHuntMonster(name: string, fields: Partial<HuntMonster> = {}): HuntMonster {
  return { name, outfitId: 1, outfitColors: null, bestiaryId: null, elements: {}, ...fields };
}
