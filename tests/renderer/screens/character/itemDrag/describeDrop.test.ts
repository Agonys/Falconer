import { readPlace, writePlace } from '@renderer/screens/character/itemDrag/cellPlace';
import { describeDrop } from '@renderer/screens/character/itemDrag/describeDrop';
import type { SheetItem } from '@shared/views/CharacterSheet';
import type { ItemPlace } from '@shared/views/ItemClick';
import { createSheetItem } from '@tests/shared/support/createSheetItem';
import { describe, expect, it } from 'vitest';

const item = (uid: number, extra: Partial<SheetItem> = {}) =>
  createSheetItem({ uid, kindId: uid, ...extra });

const inventory = {
  equipment: { helmet: item(1, { slot: 'helmet' }), ring: null },
  backpack: [
    item(2, { slot: 'helmet' }),
    item(3, { count: 50, isStackable: true }),
    item(4, { count: 28, isStackable: true, slot: 'ring' }),
    null,
    item(5, { count: 5 }),
  ],
  satchel: [null],
};

const backpack = (index: number): ItemPlace => ({ container: 'backpack', index });
const satchel = (index: number): ItemPlace => ({ container: 'satchel', index });
const worn = (slot: string): ItemPlace => ({ container: 'equipment', slot });
const drop = (place: ItemPlace, uid: number, to: ItemPlace) =>
  describeDrop(inventory, { place, uid }, to);

describe('describeDrop', () => {
  it('lets the player divide a stack that goes to a bag', () => {
    expect(drop(backpack(1), 3, satchel(0))).toEqual({
      move: { to: satchel(0), toUid: null, count: 50, stackCount: 50 },
      isDivisible: true,
    });
    expect(drop(backpack(1), 3, backpack(0))?.move.toUid).toBe(2);
    expect(drop(backpack(0), 2, satchel(0))?.isDivisible).toBe(false);
    expect(drop(backpack(4), 5, satchel(0))?.isDivisible).toBe(false);
  });

  it('puts on without asking, only where it fits', () => {
    expect(drop(backpack(2), 4, worn('ring'))).toMatchObject({ isDivisible: false });
    expect(drop(backpack(0), 2, worn('helmet'))?.move.toUid).toBe(1);
    expect(drop(backpack(0), 2, worn('ring'))).toBeNull();
    expect(drop(backpack(1), 3, worn('ring'))).toBeNull();
  });

  it('takes off to an empty place or in exchange for what fits', () => {
    expect(drop(worn('helmet'), 1, backpack(3))).not.toBeNull();
    expect(drop(worn('helmet'), 1, backpack(0))).not.toBeNull();
    expect(drop(worn('helmet'), 1, backpack(1))).toBeNull();
    expect(drop(worn('helmet'), 1, worn('ring'))).toBeNull();
  });

  it('does nothing on its own place, past the bag, or once the item is gone', () => {
    expect(drop(backpack(1), 3, backpack(1))).toBeNull();
    expect(drop(backpack(1), 3, satchel(1))).toBeNull();
    expect(drop(backpack(1), 9, satchel(0))).toBeNull();
  });
});

describe('a cell’s place', () => {
  it('reads back as it was written', () => {
    for (const place of [backpack(0), satchel(12), worn('ring')])
      expect(readPlace(writePlace(place))).toEqual(place);
    expect(readPlace(undefined)).toBeNull();
    expect(readPlace('market 1')).toBeNull();
  });
});
