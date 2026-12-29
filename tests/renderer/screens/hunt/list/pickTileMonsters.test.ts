import { pickTileMonsters } from '@renderer/screens/hunt/list/pickTileMonsters';
import { createHuntMonster } from '@tests/shared/support/createHuntMonster';
import { createHuntSummary } from '@tests/shared/support/createHuntSummary';
import { describe, expect, it } from 'vitest';

const hunt = (names: string[], portraitIndex = 0) =>
  createHuntSummary({ monsters: names.map((name) => createHuntMonster(name)), portraitIndex });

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
