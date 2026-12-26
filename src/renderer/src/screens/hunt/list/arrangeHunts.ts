import type { HuntFilter, HuntSort } from '@renderer/stores/huntFilters.svelte';
import type { HuntRecord, HuntSummary } from '@shared/views/HuntSummary';

const SORT_MEASURES: Record<Exclude<HuntSort, 'game'>, keyof HuntRecord> = {
  experience: 'experiencePerHour',
  profit: 'balancePerHour',
};

/**
 * The list as the character's filter and sorting leave it. Sorting is best first; hunts without
 * the chosen record go last, and they and equal ones keep the game's order.
 */
export function arrangeHunts(hunts: HuntSummary[], filter: HuntFilter): HuntSummary[] {
  const { isRecordedOnly, sortBy, records } = filter;
  const kept = isRecordedOnly ? hunts.filter((hunt) => hunt.bests[records]) : hunts;
  if (sortBy === 'game') return kept;

  const measure = SORT_MEASURES[sortBy];
  const recorded = kept.flatMap((hunt) => {
    const record = hunt.bests[records];

    return record ? [{ hunt, value: record[measure] }] : [];
  });
  const unrecorded = kept.filter((hunt) => !hunt.bests[records]);

  return [...recorded.sort((a, b) => b.value - a.value).map(({ hunt }) => hunt), ...unrecorded];
}
