import { describeImbuement } from '@renderer/screens/character/describeImbuement';
import { listImbuableItems } from '@renderer/screens/character/listImbuableItems';
import type { SheetImbuement, SheetItem } from '@shared/views/CharacterSheet';
import { describe, expect, it } from 'vitest';

const HOUR_MS = 3_600_000;

function imbuement(slot: number, remainingMs: number): SheetImbuement {
  return {
    slot,
    id: 'vampirism-1',
    name: 'Basic Vampirism',
    tier: 1,
    description: 'Life leech 5%',
    remainingMs,
    totalMs: 20 * HOUR_MS,
  };
}

function item(imbuementSlots: number, imbuements?: SheetImbuement[]): SheetItem {
  return {
    kindId: 1,
    itemId: 1,
    count: 1,
    stats: { name: 'thing', imbuementSlots } as SheetItem['stats'],
    imbuements,
  };
}

describe('listImbuableItems', () => {
  it('lists every slot of the worn items that take imbuements, top to bottom', () => {
    const live = imbuement(1, HOUR_MS);
    const list = listImbuableItems({
      boots: item(1, [imbuement(0, 0)]),
      weapon: item(2, [live]),
      legs: item(0),
      shield: null,
    });

    expect(list.map(({ gearSlot, imbuements }) => [gearSlot, imbuements])).toEqual([
      ['weapon', [null, live]],
      ['boots', [null]],
    ]);
  });
});

describe('describeImbuement', () => {
  it('splits the power off the name and marks little time left', () => {
    expect(describeImbuement(imbuement(0, 19 * HOUR_MS + 1))).toEqual({
      name: 'Vampirism',
      power: 'Basic',
      timeLeft: '19h 1m',
      isLow: false,
    });
    expect(describeImbuement(imbuement(0, 1))).toMatchObject({ timeLeft: '1m', isLow: true });
  });
});
