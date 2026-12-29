import { describeChestMove } from '@renderer/screens/character/depot/describeChestMove';
import { matchesCategory } from '@renderer/screens/character/depot/matchesCategory';
import { createSheetItem } from '@tests/shared/support/createSheetItem';
import { describe, expect, it } from 'vitest';

const bag = { place: { container: 'backpack', index: 2 }, uid: 3 } as const;
const pile = { place: { container: 'chest', index: 0 }, pileId: '9' } as const;
const chestCell = { container: 'chest', index: -1 } as const;

describe('a move with the account chest open', () => {
  it('puts a carried item in on a click or a drop on the chest', () => {
    expect(describeChestMove(bag, null)).toEqual({ type: 'deposit-item', target: bag });
    expect(describeChestMove(bag, chestCell)).toEqual({ type: 'deposit-item', target: bag });
    expect(describeChestMove(bag, { container: 'satchel', index: 0 })).toBeNull();
  });

  it('takes a pile out into the bag it is dropped on', () => {
    expect(describeChestMove(pile, null)).toEqual({ type: 'withdraw-item', pileId: '9' });
    expect(describeChestMove(pile, { container: 'satchel', index: 4 })).toMatchObject({
      to: 'satchel',
    });
    expect(describeChestMove(pile, chestCell)).toBeNull();
  });
});

describe('the depot filters', () => {
  const item = (kindId: number, slot?: string) => createSheetItem({ kindId, slot });

  it("sorts items as the game's filters do", () => {
    expect(matchesCategory(item(266), 'potion', [])).toBe(true);
    expect(matchesCategory(item(3447), 'ammo', [])).toBe(true);
    expect(matchesCategory(item(1, 'ammo'), 'ammo', [])).toBe(true);
    expect(matchesCategory(item(5877), 'creature', [5877])).toBe(true);
    expect(matchesCategory(item(3370, 'armor'), 'armor', [])).toBe(true);
    expect(matchesCategory(item(3370, 'armor'), 'legs', [])).toBe(false);
  });
});
