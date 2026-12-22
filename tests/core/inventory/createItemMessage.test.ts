import { createItemMessage } from '@core/inventory/createItemMessage';
import type { ItemAction, ItemPlace } from '@core/inventory/ItemClick';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import { describe, expect, it } from 'vitest';

const ARMOR = { uid: 1, itemId: 3370, count: 1, name: 'knight armor', slot: 'armor' };
const WORN_RING = {
  uid: 2,
  itemId: 3098,
  equippedItemId: 3100,
  count: 1,
  name: 'ring of healing',
  slot: 'ring',
};
const PRODUCT = { itemId: 5877, name: 'green dragon leather' };

function startSession() {
  let send: (message: GameMessage) => void = () => undefined;
  const session = new GameSession(
    {
      onMessage: (listener) => {
        send = listener;

        return () => undefined;
      },
    },
    () => undefined,
  );
  send({
    type: 'player-inventory',
    slots: [
      ARMOR,
      { uid: 3, count: 100, ...PRODUCT },
      null,
      { uid: 4, count: 20, ...PRODUCT },
      { uid: 5, itemId: 9000, count: 1, name: 'bound helmet', slot: 'helmet', bound: true },
    ],
    satchel: [{ uid: 6, count: 7, ...PRODUCT }],
    equipment: { ring: WORN_RING },
  });

  return { session, send: (message: GameMessage) => send(message) };
}

const backpack = (index: number): ItemPlace => ({ container: 'backpack', index });
const satchel = (index: number): ItemPlace => ({ container: 'satchel', index });
const RING: ItemPlace = { container: 'equipment', slot: 'ring' };

function click(
  place: ItemPlace,
  uid: number,
  action: ItemAction,
  { session } = startSession(),
): GameMessage | null {
  const { inventory } = session.snapshot;
  if (!inventory) throw new Error('no inventory');

  return createItemMessage(inventory, { place, uid }, action);
}

describe('createItemMessage', () => {
  it('puts on what has a slot, and takes off what is worn', () => {
    expect(click(backpack(0), 1, { type: 'equip' })).toEqual({
      type: 'equip-item',
      ref: { container: 'backpack', index: 0 },
    });
    expect(click(RING, 2, { type: 'equip' })).toEqual({
      type: 'equip-item',
      ref: { container: 'equipment', slot: 'ring' },
    });
    expect(click(backpack(1), 3, { type: 'equip' })).toBeNull();
  });

  it('moves a part only of what the game says lies in stacks', () => {
    const part = { type: 'move', to: satchel(1), toUid: null, count: 5 } as const;
    const started = startSession();
    const put = (item: object) =>
      started.send({
        type: 'inventory-delta',
        slotCount: 5,
        satchelCount: 2,
        changes: [{ container: 'backpack', index: 0, item }],
      });

    put({ uid: 7, count: 20, ...PRODUCT });
    expect(click(backpack(0), 7, { ...part, stackCount: 20 }, started)).toBeNull();
    put({ uid: 7, count: 20, ...PRODUCT, cumulative: true });
    expect(click(backpack(0), 7, { ...part, stackCount: 20 }, started)).toMatchObject({ count: 5 });
    put({ uid: 8, count: 28, itemId: 3048, name: 'might ring', slot: 'ring', piles: true });
    expect(click(backpack(0), 8, { ...part, stackCount: 28 }, started)).toMatchObject({ count: 5 });
  });

  it('locks one item, but nothing bound or in the satchel', () => {
    const lock: ItemAction = { type: 'lock-sell', isLocked: true };

    expect(click(RING, 2, lock)).toEqual({ type: 'set-sell-lock', uid: 2, locked: true });
    expect(click(backpack(4), 5, lock)).toBeNull();
    expect(click(satchel(0), 6, lock)).toBeNull();
  });

  it("names a worn item's kind, not its worn look", () => {
    expect(click(RING, 2, { type: 'loot-destination', destination: 'satchel' })).toEqual({
      type: 'set-loot-destination',
      itemId: 3098,
      destination: 'satchel',
    });
    expect(click(RING, 2, { type: 'analyzer-value', mode: 'auction' })).toEqual({
      type: 'set-analyzer-value',
      itemId: 3098,
      mode: 'auction',
    });
    expect(click(RING, 2, { type: 'analyzer-value', mode: 'custom', value: 0 })).toEqual({
      type: 'set-analyzer-value',
      itemId: 3098,
      mode: 'custom',
      value: 0,
    });
  });

  it('destroys the stack, or all of its kind in the bag', () => {
    expect(click(backpack(1), 3, { type: 'destroy', isWholeKind: false, count: 100 })).toEqual({
      type: 'destroy-backpack-item',
      uid: 3,
      all: false,
    });
    expect(click(backpack(1), 3, { type: 'destroy', isWholeKind: true, count: 120 })).toEqual({
      type: 'destroy-backpack-item',
      uid: 3,
      all: true,
    });
    expect(click(RING, 2, { type: 'destroy', isWholeKind: false, count: 1 })).toEqual({
      type: 'destroy-backpack-item',
      uid: 2,
      all: false,
    });
    expect(click(RING, 2, { type: 'destroy', isWholeKind: true, count: 1 })).toBeNull();
  });

  it('destroys nothing when there is more or less of it than the button said', () => {
    expect(click(backpack(1), 3, { type: 'destroy', isWholeKind: false, count: 99 })).toBeNull();
    expect(click(backpack(1), 3, { type: 'destroy', isWholeKind: true, count: 100 })).toBeNull();
  });

  it('sends nothing once another item, or none, is at the place', () => {
    const started = startSession();
    const change = (item: object | null) =>
      started.send({
        type: 'inventory-delta',
        slotCount: 5,
        satchelCount: 1,
        changes: [{ container: 'backpack', index: 0, item }],
      });
    const destroy: ItemAction = { type: 'destroy', isWholeKind: false, count: 1 };

    change({ ...ARMOR, uid: 99 });
    expect(click(backpack(0), 1, destroy, started)).toBeNull();
    expect(click(backpack(0), 1, { type: 'equip' }, started)).toBeNull();

    change(null);
    expect(click(backpack(0), 1, destroy, started)).toBeNull();
  });
});

describe('loot-destinations', () => {
  it('tells where hunts put each item carried', () => {
    const { session, send } = startSession();
    send({
      type: 'loot-destinations',
      entries: [{ itemId: 3370, destination: 'satchel' }, { itemId: 5877, destination: 'moon' }, 1],
    });

    const items = toCharacterSheet(session.snapshot, null)?.inventory?.backpack;
    expect(items?.[0]?.lootDestination).toBe('satchel');
    expect(items?.[1]?.lootDestination).toBeUndefined();
  });
});
