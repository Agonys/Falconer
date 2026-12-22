import { createDepotState } from '@core/depot/DepotState';
import { createDepotOpenMessage, createDepotSortMessage } from '@core/depot/depotMessages';
import { createItemMessage } from '@core/inventory/createItemMessage';
import type { ItemAction, ItemPlace } from '@core/inventory/ItemClick';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';

const LEATHER = { itemId: 5877, name: 'green dragon leather', cumulative: true };
const ARMOR = { uid: 1, itemId: 3370, count: 1, name: 'knight armor', slot: 'armor' };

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
    slots: [ARMOR, { uid: 3, count: 100, ...LEATHER }, null],
    satchel: [],
    equipment: {},
  });

  return { session, send: (message: GameMessage) => send(message) };
}

const depotUpdate = {
  type: 'depot-update',
  slots: [{ uid: 7, count: 20, ...LEATHER }, null],
  sortCategories: ['ring', 5],
  sortReadyInMs: 0,
};

const backpack = (index: number): ItemPlace => ({ container: 'backpack', index });
const depot = (index: number): ItemPlace => ({ container: 'depot', index });

function click(place: ItemPlace, uid: number, action: ItemAction): GameMessage | null {
  const { session, send } = startSession();
  session.snapshot.depot = createDepotState();
  send(depotUpdate);
  const { inventory, depot: state } = session.snapshot;
  if (!inventory || !state?.slots) throw new Error('nothing to click in');

  return createItemMessage({ ...inventory, depot: state.slots }, { place, uid }, action);
}

describe('depot', () => {
  it('keeps what the server says only while the player has it open', () => {
    const { session, send } = startSession();
    send(depotUpdate);
    expect(session.snapshot.depot).toBeNull();

    session.snapshot.depot = createDepotState();
    send(depotUpdate);
    expect(session.snapshot.depot?.slots?.map((item) => item?.uid ?? null)).toEqual([7, null]);
    expect(session.snapshot.depot?.sortCategories).toEqual(['ring']);

    send({ type: 'instance-enter', scenarioId: 'rat-hunt' });
    expect(session.snapshot.depot).toBeNull();
  });

  it('opens in the city alone and sorts only after the cooldown', () => {
    expect(createDepotOpenMessage('main-city')).toEqual({ type: 'depot-open' });
    expect(createDepotOpenMessage('rat-hunt')).toBeNull();

    const loaded = { ...createDepotState(), slots: [], sortReadyAt: 2000 };
    expect(createDepotSortMessage(loaded, ['ring'], 1000)).toBeNull();
    expect(createDepotSortMessage(loaded, ['ring'], 2000)).toEqual({
      type: 'sort-depot',
      categories: ['ring'],
    });
    expect(createDepotSortMessage(createDepotState(), ['ring'], 0)).toBeNull();
  });

  it('moves with the uid of what is in the depot, at both ends', () => {
    const toPack = {
      type: 'move',
      to: backpack(2),
      toUid: null,
      count: 5,
      stackCount: 20,
    } as const;
    expect(click(depot(0), 7, toPack)).toEqual({
      type: 'move-item',
      from: { container: 'depot', index: 0, uid: 7 },
      to: backpack(2),
      count: 5,
    });

    const toStack = { type: 'move', to: depot(0), toUid: 7, count: 100, stackCount: 100 } as const;
    expect(click(backpack(1), 3, toStack)).toEqual({
      type: 'move-item',
      from: backpack(1),
      to: { container: 'depot', index: 0, uid: 7 },
    });
  });

  it('stores and withdraws all with equip-item, a part onto the same kind or a free slot', () => {
    const all = { type: 'depot-transfer', count: 1, stackCount: 1 } as const;
    expect(click(backpack(0), 1, all)).toEqual({ type: 'equip-item', ref: backpack(0) });

    const store = { type: 'depot-transfer', count: 5, stackCount: 100 } as const;
    expect(click(backpack(1), 3, store)).toEqual({
      type: 'move-item',
      from: backpack(1),
      to: { container: 'depot', index: 0, uid: 7 },
      count: 5,
    });

    const withdraw = { type: 'depot-transfer', count: 5, stackCount: 20 } as const;
    expect(click(depot(0), 7, withdraw)).toEqual({
      type: 'move-item',
      from: { container: 'depot', index: 0, uid: 7 },
      to: backpack(1),
      count: 5,
    });
  });

  it('destroys, locks and equips nothing in the depot', () => {
    expect(click(depot(0), 7, { type: 'destroy', isWholeKind: false, count: 20 })).toBeNull();
    expect(click(depot(0), 7, { type: 'lock-sell', isLocked: true })).toBeNull();
    expect(click(depot(0), 7, { type: 'equip' })).toBeNull();
  });
});
