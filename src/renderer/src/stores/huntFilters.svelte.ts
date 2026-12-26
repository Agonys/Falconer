export type HuntSort = 'game' | 'experience' | 'profit';

export interface HuntFilter {
  /** Only the hunts where the character has a record of its own. */
  isRecordedOnly: boolean;
  sortBy: HuntSort;
  /** Which of the two records the filter and the sorting read. */
  records: 'solo' | 'party';
}

const INITIAL: HuntFilter = { isRecordedOnly: false, sortBy: 'game', records: 'solo' };

/** How each character's hunt list is filtered and sorted, kept while the app runs. */
class HuntFilters {
  private filters = $state<Record<string, HuntFilter>>({});

  reset(characterId: string): void {
    delete this.filters[characterId];
  }

  get(characterId: string): HuntFilter {
    return this.filters[characterId] ?? INITIAL;
  }

  change(characterId: string, changes: Partial<HuntFilter>): void {
    this.filters[characterId] = { ...this.get(characterId), ...changes };
  }
}

export const huntFilters = new HuntFilters();
