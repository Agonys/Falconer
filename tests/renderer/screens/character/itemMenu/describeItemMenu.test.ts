import {
  describeItemMenu,
  findTarget,
} from '@renderer/screens/character/itemMenu/describeItemMenu';
import { placeMenu } from '@renderer/screens/character/itemMenu/placeMenu';
import { readOwnValue } from '@renderer/screens/character/itemMenu/readOwnValue';
import type { SheetItem } from '@shared/views/CharacterSheet';
import { createSheetItem } from '@tests/shared/support/createSheetItem';
import { describe, expect, it } from 'vitest';

const item = (uid: number, kindId: number, extra: Partial<SheetItem> = {}) =>
  createSheetItem({ uid, kindId, ...extra });

const RING = item(1, 3098, { itemId: 3100, slot: 'ring' });
const STACK = item(2, 5877, { count: 100 });
const REST = item(3, 5877, { count: 20 });
const HELMET = item(4, 9000, { slot: 'helmet', isBound: true });
const COINS = item(5, 3031, { count: 50 });
const inventory = {
  equipment: { ring: RING, armor: null },
  backpack: [STACK, null, REST, HELMET, COINS],
  satchel: [item(6, 5877, { count: 7 })],
};

describe('describeItemMenu', () => {
  it('offers "Imbue" on an item with slots, not while the depot is open', () => {
    const boots = createSheetItem({ uid: 8, kindId: 9001, stats: { imbuementSlots: 1 } });
    const place = { container: 'backpack' as const, index: 0 };

    expect(describeItemMenu(inventory, boots, place).canImbue).toBe(true);
    expect(describeItemMenu({ ...inventory, depot: [] }, boots, place).canImbue).toBe(false);
  });

  it('takes off what is worn, and has no whole kind for it', () => {
    const offer = describeItemMenu(inventory, RING, { container: 'equipment', slot: 'ring' });

    expect(offer).toEqual({
      transferLabel: null,
      equipLabel: 'De-equip',
      use: null,
      canLock: true,
      isCoin: false,
      canImbue: false,
      wholeKind: null,
    });
  });

  it('offers what fits the item and its bag', () => {
    const inBackpack = (index: number) => ({ container: 'backpack' as const, index });

    expect(describeItemMenu(inventory, STACK, inBackpack(0))).toEqual({
      transferLabel: null,
      equipLabel: null,
      use: null,
      canLock: true,
      isCoin: false,
      canImbue: false,
      wholeKind: { count: 120, bag: 'backpack' },
    });
    expect(describeItemMenu(inventory, HELMET, inBackpack(3))).toMatchObject({
      transferLabel: null,
      equipLabel: 'Equip',
      canLock: false,
      wholeKind: null,
    });
    expect(describeItemMenu(inventory, COINS, inBackpack(4)).isCoin).toBe(true);
    expect(
      describeItemMenu(inventory, item(6, 5877), { container: 'satchel', index: 0 }),
    ).toMatchObject({ canLock: false, wholeKind: null });
  });
});

describe('findTarget', () => {
  it('finds the clicked item only while it is where it was clicked', () => {
    const at = (index: number, uid: number) => ({
      place: { container: 'backpack' as const, index },
      uid,
    });

    expect(findTarget(inventory, at(0, 2))).toBe(STACK);
    expect(findTarget(inventory, at(0, 3))).toBeNull();
    expect(findTarget(inventory, at(1, 2))).toBeNull();
    expect(findTarget(inventory, at(40, 2))).toBeNull();
  });
});

describe('placeMenu', () => {
  const bounds = { top: 10, left: 20, right: 420, bottom: 310 };

  it('is at the pointer, or as near as the pane lets it', () => {
    const size = { width: 100, height: 200 };

    expect(placeMenu({ x: 50, y: 60 }, size, bounds)).toEqual({ top: 60, left: 50 });
    expect(placeMenu({ x: 400, y: 300 }, size, bounds)).toEqual({ top: 110, left: 320 });
    expect(placeMenu({ x: 50, y: 60 }, { width: 100, height: 900 }, bounds).top).toBe(10);
  });
});

describe('readOwnValue', () => {
  it('reads the digits typed, and nothing without any', () => {
    expect(readOwnValue('12.500 gp')).toBe(12500);
    expect(readOwnValue('0')).toBe(0);
    expect(readOwnValue('gold')).toBeNull();
  });
});

describe('describeItemMenu, "Use"', () => {
  const WEAPON = item(8, 28540, { trains: 'sword' });
  const place = { container: 'backpack' as const, index: 0 };
  const carried = { equipment: {}, backpack: [WEAPON], satchel: [] };

  it('offers it on a training weapon, saying why when it can’t be', () => {
    expect(describeItemMenu(carried, WEAPON, place, true).use).toEqual({
      skill: 'sword',
      blocked: null,
    });
    expect(describeItemMenu(carried, WEAPON, place, false).use?.blocked).toMatch('city');
    expect(describeItemMenu({ ...carried, depot: [] }, WEAPON, place, true).use?.blocked).toMatch(
      'depot',
    );
  });
});
