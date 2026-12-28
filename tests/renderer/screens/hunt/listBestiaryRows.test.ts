import { listBestiaryRows } from '@renderer/screens/hunt/route/listBestiaryRows';
import type { HuntKillRates } from '@shared/views/HuntKillRates';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { describe, expect, it } from 'vitest';

function hunt(id: string, ...species: string[]): HuntSummary {
  return {
    id,
    name: id,
    description: '',
    monsters: species.map((bestiaryId) => ({
      name: bestiaryId,
      outfitId: 1,
      outfitColors: null,
      bestiaryId,
      elements: {},
    })),
    portraitIndex: 0,
    loot: [],
    tiers: [],
    bests: { solo: null, party: null },
  };
}

const BESTIARY = {
  // `orc` is 10 short of its second stage (100 + 200), `rat` 60 short of its first.
  kills: { rat: 40, orc: 290, troll: 90 },
  stages: {},
  killsRequired: 100,
  progress: null,
  unlockAnswer: null,
};

const laps = (ms: number, kills: Record<string, number>, tier = 2) => ({
  countedMs: 0,
  kills: {},
  laps: { tier, count: 1, ms, kills },
});

const list = (hunts: HuntSummary[], rates: HuntKillRates = {}, route: string[] = []) =>
  listBestiaryRows(
    hunts,
    BESTIARY,
    {},
    rates,
    route.map((huntId) => ({ huntId, tier: 2 })),
  );

const names = (rows: ReturnType<typeof list>) =>
  rows.map(({ hunt: { id }, monster }) => `${id}:${monster.name}`);

describe('listBestiaryRows', () => {
  it('has a row a monster, the timed ones first, the others by kills left', () => {
    const rows = list([hunt('a', 'rat', 'orc'), hunt('b', 'troll')], {
      // 10 minutes and 6 rats: 60 left take 100 minutes. No orc seen.
      a: { countedMs: 600_000, kills: { rat: 6 } },
    });

    expect(names(rows)).toEqual(['a:rat', 'a:orc', 'b:troll']);
    expect(rows[0]).toMatchObject({ inHuntMs: 6_000_000, onRouteMs: null });
  });

  it('says the tier the kills are on the way from, and the kills into it', () => {
    const [orc] = list([hunt('orcs', 'orc')]);

    expect(orc?.step).toEqual({ tier: 1, progress: 190, size: 200 });
  });

  it('times the route by every stop’s lap, with the kills of each that has the monster', () => {
    const hunts = [hunt('rats', 'rat'), hunt('more', 'rat', 'troll'), hunt('off', 'rat')];
    const rates = { rats: laps(100_000, { rat: 10 }), more: laps(200_000, { rat: 5, troll: 5 }) };
    const rows = list(hunts, rates, ['rats', 'more']);
    const rat = rows.find(({ hunt: { id } }) => id === 'rats');

    // 60 rats at 15 a round of 300 s: 4 rounds. In the hunt alone: 6 laps of 100 s.
    expect(rat).toMatchObject({ onRouteMs: 1_200_000, inHuntMs: 600_000, laps: 6 });
    expect(rows.find(({ hunt: { id } }) => id === 'off')?.onRouteMs).toBeNull();
  });

  it('leaves the route blank while a stop has no lap on its difficulty', () => {
    const hunts = [hunt('rats', 'rat'), hunt('orcs', 'orc')];
    const rates = { rats: laps(100_000, { rat: 10 }), orcs: laps(100_000, { orc: 1 }, 1) };
    const rows = list(hunts, rates, ['rats', 'orcs']);

    expect(rows.map(({ onRouteMs }) => onRouteMs)).toEqual([null, null]);
  });

  it('says the average lap only of the difficulty the row is walked on', () => {
    const tiers = [0, 1].map((index) => ({
      index,
      name: index === 0 ? 'Cautious' : 'Bold',
      monsterCount: 1,
      monsterIndexes: [0],
      loot: [],
    }));
    const rats = { ...hunt('rats', 'rat'), tiers };
    const rates = { rats: laps(100_000, { rat: 10 }, 0) };

    // Off the route a hunt is counted on its last open difficulty.
    expect(list([rats], rates)[0]).toMatchObject({ difficulty: 'Bold', lapMs: null, laps: null });

    const [onRoute] = listBestiaryRows([rats], BESTIARY, {}, rates, [{ huntId: 'rats', tier: 0 }]);
    expect(onRoute).toMatchObject({ difficulty: 'Cautious', lapMs: 100_000, laps: 6 });
  });

  it('times a hunt by its minutes when the laps are of another difficulty', () => {
    const rates = {
      rats: { ...laps(100_000, { rat: 10 }, 1), countedMs: 600_000, kills: { rat: 6 } },
    };
    const [rat] = list([hunt('rats', 'rat')], rates);

    expect(rat).toMatchObject({ inHuntMs: 6_000_000, laps: null, lapMs: null });
  });
});
