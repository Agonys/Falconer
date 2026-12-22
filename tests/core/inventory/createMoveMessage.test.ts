import { createItemMessage } from '@core/inventory/createItemMessage';
import type { ItemMove, ItemPlace } from '@core/inventory/ItemClick';
import type { CarriedItem, Inventory } from '@core/session/SessionState';
import { describe, expect, it } from 'vitest';

const item = (uid: number, extra: Partial<CarriedItem> = {}) =>
  ({ uid, kindId: uid, itemId: uid, count: 1, ...extra }) as CarriedItem;

const HELMET = item(1, { slot: 'helmet' });
const OTHER_HELMET = item(2, { slot: 'helmet' });
const GEMS = item(3, { count: 50, isStackable: true });
const RINGS = item(4, { count: 28, isStackable: true, slot: 'ring' });
const CHARGED = item(5, { count: 5 });

const inventory: Inventory = {
  equipment: { helmet: HELMET, ring: null },
  backpack: [OTHER_HELMET, GEMS, RINGS, null, CHARGED],
  satchel: [null, null],
};

const backpack = (index: number): ItemPlace => ({ container: 'backpack', index });
const satchel = (index: number): ItemPlace => ({ container: 'satchel', index });
const worn = (slot: string): ItemPlace => ({ container: 'equipment', slot });

function move(from: ItemPlace, uid: number, to: ItemPlace, extra: Partial<ItemMove> = {}) {
  return createItemMessage(
    inventory,
    { place: from, uid },
    { type: 'move', to, toUid: null, count: 1, stackCount: 1, ...extra },
  );
}

describe('createMoveMessage', () => {
  it('sends no count with a whole stack, and one with a part of it', () => {
    const from = backpack(1);
    const to = satchel(0);

    expect(move(from, 3, to, { count: 50, stackCount: 50 })).toEqual({
      type: 'move-item',
      from,
      to,
    });
    expect(move(from, 3, to, { count: 5, stackCount: 50 })).toEqual({
      type: 'move-item',
      from,
      to,
      count: 5,
    });
  });

  it('puts on what fits the slot, whole, and nothing else', () => {
    expect(move(backpack(0), 2, worn('helmet'), { toUid: 1 })).toEqual({
      type: 'move-item',
      from: backpack(0),
      to: worn('helmet'),
    });
    expect(move(backpack(2), 4, worn('ring'), { count: 28, stackCount: 28 })).not.toBeNull();
    expect(move(backpack(2), 4, worn('ring'), { count: 2, stackCount: 28 })).toBeNull();
    expect(move(backpack(0), 2, worn('ring'))).toBeNull();
    expect(move(worn('helmet'), 1, worn('ring'))).toBeNull();
  });

  it('takes off to an empty place or in exchange for what fits', () => {
    expect(move(worn('helmet'), 1, backpack(3))).toEqual({
      type: 'move-item',
      from: worn('helmet'),
      to: backpack(3),
    });
    expect(move(worn('helmet'), 1, backpack(0), { toUid: 2 })).not.toBeNull();
    expect(move(worn('helmet'), 1, backpack(1), { toUid: 3 })).toBeNull();
  });

  it('sends nothing when either place or the count is not as the player saw it', () => {
    const all = { count: 50, stackCount: 50 };

    expect(move(backpack(1), 99, satchel(0), all)).toBeNull();
    expect(move(backpack(3), 3, satchel(0), all)).toBeNull();
    expect(move(backpack(1), 3, satchel(0), { count: 5, stackCount: 49 })).toBeNull();
    expect(move(backpack(1), 3, satchel(0), { ...all, toUid: 7 })).toBeNull();
    expect(move(backpack(1), 3, backpack(0), all)).toBeNull();
  });

  it('sends nothing for a place that is not there, its own, or a count that cannot be', () => {
    expect(move(backpack(1), 3, satchel(2), { count: 50, stackCount: 50 })).toBeNull();
    expect(move(backpack(1), 3, backpack(1), { toUid: 3, count: 5, stackCount: 50 })).toBeNull();
    expect(move(backpack(1), 3, satchel(0), { count: 0, stackCount: 50 })).toBeNull();
    expect(move(backpack(1), 3, satchel(0), { count: 51, stackCount: 50 })).toBeNull();
    expect(move(backpack(4), 5, satchel(0), { count: 2, stackCount: 5 })).toBeNull();
  });
});
