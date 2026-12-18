import { pickTileMonsters } from '@renderer/screens/hunt/pickTileMonsters';
import { describe, expect, it } from 'vitest';

function hunt(names: string[], portraitIndex = 0) {
  return {
    id: 'hunt',
    name: 'Hunt',
    monsters: names.map((name) => ({ name, outfitId: 1, outfitColors: null })),
    portraitIndex,
    bests: { solo: null, party: null },
  };
}

const read = ({ shown, moreCount }: ReturnType<typeof pickTileMonsters>) => ({
  shown: shown.map(({ name }) => name),
  moreCount,
});

describe('pickTileMonsters', () => {
  it('shows two, the hunt’s face first, and counts the rest', () => {
    expect(read(pickTileMonsters(hunt(['Rat', 'Orc', 'Troll', 'Wolf'], 2)))).toEqual({
      shown: ['Troll', 'Rat'],
      moreCount: 2,
    });
  });

  it('shows all of a hunt with two or fewer', () => {
    expect(read(pickTileMonsters(hunt(['Rat'], 7)))).toEqual({ shown: ['Rat'], moreCount: 0 });
  });
});
