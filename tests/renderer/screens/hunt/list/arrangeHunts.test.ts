import { arrangeHunts } from '@renderer/screens/hunt/list/arrangeHunts';
import type { HuntFilter } from '@renderer/stores/huntFilters.svelte';
import type { HuntRecord } from '@shared/views/HuntSummary';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';
import { describe, expect, it } from 'vitest';

const record = (experiencePerHour: number, balancePerHour: number): HuntRecord => ({
  experiencePerHour,
  balancePerHour,
});

const hunt = (name: string, solo: HuntRecord | null, party: HuntRecord | null = null) =>
  createHuntSummary({ name, bests: { solo, party } });

const HUNTS = [
  hunt('unrecorded first', null),
  hunt('loss', record(500, -20)),
  hunt('rich', record(100, 900), record(50, 5)),
  hunt('unrecorded last', null, record(999, 999)),
  hunt('fast', record(800, 10)),
];

function arrange(changes: Partial<HuntFilter>): string[] {
  const filter: HuntFilter = { isRecordedOnly: false, sortBy: 'game', records: 'solo', ...changes };

  return arrangeHunts(HUNTS, filter).map(({ name }) => name);
}

describe('arrangeHunts', () => {
  it('keeps the game’s order by default', () => {
    expect(arrange({})).toEqual(HUNTS.map(({ name }) => name));
  });

  it('keeps only the hunts with the chosen record', () => {
    expect(arrange({ isRecordedOnly: true })).toEqual(['loss', 'rich', 'fast']);
    expect(arrange({ isRecordedOnly: true, records: 'party' })).toEqual([
      'rich',
      'unrecorded last',
    ]);
  });

  it('sorts by XP per hour, hunts without a record last in the game’s order', () => {
    expect(arrange({ sortBy: 'experience' })).toEqual([
      'fast',
      'loss',
      'rich',
      'unrecorded first',
      'unrecorded last',
    ]);
  });

  it('sorts by profit per hour, a loss still above no record', () => {
    expect(arrange({ sortBy: 'profit', records: 'solo' })).toEqual([
      'rich',
      'fast',
      'loss',
      'unrecorded first',
      'unrecorded last',
    ]);
  });

  it('filters and sorts together by party records', () => {
    expect(arrange({ isRecordedOnly: true, sortBy: 'experience', records: 'party' })).toEqual([
      'unrecorded last',
      'rich',
    ]);
  });
});
