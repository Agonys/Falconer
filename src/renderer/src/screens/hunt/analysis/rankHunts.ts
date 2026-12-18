import type { HuntMonster, HuntRecord, HuntSummary } from '@shared/views/HuntSummary';

export interface RecordedHunt extends HuntRecord {
  id: string;
  name: string;
  /** The monster the game shows as the hunt's face. */
  face: HuntMonster | null;
}

export type HuntMeasure = keyof HuntRecord;

/** The hunts with a record of that kind, with its numbers. */
export function listRecordedHunts(
  hunts: HuntSummary[],
  mode: keyof HuntSummary['bests'],
): RecordedHunt[] {
  return hunts.flatMap(({ id, name, bests, monsters, portraitIndex }) => {
    const record = bests[mode];

    const face = monsters[portraitIndex] ?? monsters[0] ?? null;

    return record ? [{ id, name, face, ...record }] : [];
  });
}

/** Best first; equal ones keep the game's order. */
export function rankHunts(hunts: RecordedHunt[], measure: HuntMeasure): RecordedHunt[] {
  return hunts.toSorted((first, second) => second[measure] - first[measure]);
}

/** The hunts among the best `count` of either measure. */
export function listTopHuntIds(hunts: RecordedHunt[], count: number): Set<string> {
  const measures: HuntMeasure[] = ['balancePerHour', 'experiencePerHour'];

  return new Set(
    measures.flatMap((measure) =>
      rankHunts(hunts, measure)
        .slice(0, count)
        .map((hunt) => hunt.id),
    ),
  );
}
