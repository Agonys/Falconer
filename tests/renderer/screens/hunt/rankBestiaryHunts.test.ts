import { rankBestiaryHunts } from '@renderer/screens/hunt/route/rankBestiaryHunts';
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

describe('rankBestiaryHunts', () => {
  it('orders by the kills all of a hunt’s monsters still need, the ones without any last', () => {
    const hunts = [hunt('nothing'), hunt('both', 'rat', 'troll'), hunt('orcs', 'orc')];
    const ranked = rankBestiaryHunts(hunts, BESTIARY, {}, {});

    expect(ranked.map(({ hunt: { id }, killsLeft }) => [id, killsLeft])).toEqual([
      ['orcs', 10],
      ['both', 70],
      ['nothing', null],
    ]);
  });

  it('keeps the game’s order while the counts aren’t known', () => {
    const ranked = rankBestiaryHunts([hunt('b', 'rat'), hunt('a', 'orc')], null, {}, {});

    expect(ranked.map(({ hunt: { id } }) => id)).toEqual(['b', 'a']);
  });

  it('estimates from the kills seen in that hunt, the slowest monster’s', () => {
    const hunts = [hunt('both', 'rat', 'troll'), hunt('orcs', 'orc'), hunt('rats', 'rat')];
    const ranked = rankBestiaryHunts(
      hunts,
      BESTIARY,
      {},
      {
        // 10 minutes: 6 rats (60 left: 100 minutes), 2 trolls (10 left: 50 minutes).
        both: { countedMs: 600_000, kills: { rat: 6, troll: 2 } },
        // Too short a count.
        orcs: { countedMs: 60_000, kills: { orc: 9 } },
      },
    );
    const times = Object.fromEntries(ranked.map(({ hunt: { id }, timeMs }) => [id, timeMs]));

    expect(times).toEqual({ both: 6_000_000, orcs: null, rats: null });
  });

  it('counts whole laps where a route measured them', () => {
    const laps = { tier: 2, count: 2, ms: 400_000, kills: { rat: 50 } };
    const ranked = rankBestiaryHunts(
      [hunt('rats', 'rat')],
      BESTIARY,
      {},
      // 25 a lap of 200 s: 60 left take 3 laps.
      { rats: { countedMs: 0, kills: {}, laps } },
    );

    expect(ranked[0]).toMatchObject({ laps: 3, timeMs: 600_000 });
  });

  it('counts a hunt on the route on its own difficulty', () => {
    const both = hunt('both', 'rat', 'troll');
    both.tiers = [0, 1].map((index) => ({
      index,
      name: `Tier ${index}`,
      monsterCount: 1,
      monsterIndexes: index === 0 ? [0] : [0, 1],
      loot: [],
    }));
    const [ranked] = rankBestiaryHunts([both], BESTIARY, {}, {}, new Map([['both', 0]]));

    expect(ranked?.killsLeft).toBe(60);
  });
});
