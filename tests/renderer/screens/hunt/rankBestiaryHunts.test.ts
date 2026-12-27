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
    const ranked = rankBestiaryHunts(hunts, BESTIARY, {});

    expect(ranked.map(({ hunt: { id }, killsLeft }) => [id, killsLeft])).toEqual([
      ['orcs', 10],
      ['both', 70],
      ['nothing', null],
    ]);
  });

  it('keeps the game’s order while the counts aren’t known', () => {
    const ranked = rankBestiaryHunts([hunt('b', 'rat'), hunt('a', 'orc')], null, {});

    expect(ranked.map(({ hunt: { id } }) => id)).toEqual(['b', 'a']);
  });
});
