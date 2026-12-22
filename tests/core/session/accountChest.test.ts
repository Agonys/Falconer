import type { AccountChestAction } from '@core/depot/AccountChestAction';
import { chestExpansionPrice, chestSlotPrice } from '@core/depot/accountChestPrices';
import { createAccountChestMessage } from '@core/depot/createAccountChestMessage';
import { createDepotState } from '@core/depot/DepotState';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';

const AMULET = { itemId: 3081, name: 'stone skin amulet', piles: true };

function startSession(isOpen = true) {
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
    slots: [{ uid: 3, count: 4, ...AMULET }],
    satchel: [],
    equipment: {},
  });
  if (isOpen) session.snapshot.depot = createDepotState();

  return { session, send: (message: GameMessage) => send(message) };
}

function chestUpdate(busy = false): GameMessage {
  return {
    type: 'account-chest-update',
    gold: 10,
    goldPhase: 0,
    slots: 5,
    piles: [{ id: '193773', item: { uid: 9, count: 4, ...AMULET } }, { id: 7 }],
    busy,
  };
}

function click(action: AccountChestAction, busy = false): GameMessage | null {
  const { session, send } = startSession();
  send(chestUpdate(busy));

  return createAccountChestMessage(
    session.snapshot.depot?.chest ?? null,
    session.snapshot.inventory,
    action,
  );
}

const target = { place: { container: 'backpack', index: 0 }, uid: 3 } as const;

describe('account chest', () => {
  it('keeps what the server says only while the depot is open', () => {
    const closed = startSession(false);
    closed.send(chestUpdate());
    expect(closed.session.snapshot.depot).toBeNull();

    const { session, send } = startSession();
    send(chestUpdate());
    send({ type: 'depot-update', slots: [null] });
    expect(session.snapshot.depot?.chest?.piles.map(({ id }) => id)).toEqual(['193773']);
    expect(session.snapshot.depot?.chest?.slots).toBe(5);
  });

  it('asks for the chest before it is known', () => {
    expect(createAccountChestMessage(null, null, { type: 'open' })).toEqual({
      type: 'account-chest',
      op: 'open',
    });
  });

  it('deposits a carried stack, with a count for a part only', () => {
    const deposit = { type: 'deposit-item', target, stackCount: 4 } as const;
    expect(click({ ...deposit, count: 4 })).toEqual({
      type: 'account-chest',
      op: 'deposit-item',
      from: { container: 'backpack', index: 0 },
    });
    expect(click({ ...deposit, count: 2 })).toMatchObject({ count: 2 });
    expect(click({ ...deposit, count: 5 })).toBeNull();
    expect(click({ ...deposit, count: 2, stackCount: 3 })).toBeNull();
  });

  it('withdraws a pile by its id, into the bag it was dropped on', () => {
    const withdraw = { type: 'withdraw-item', pileId: '193773', stackCount: 4 } as const;
    expect(click({ ...withdraw, count: 4 })).toEqual({
      type: 'account-chest',
      op: 'withdraw-item',
      pileId: '193773',
    });
    expect(click({ ...withdraw, count: 1, to: 'satchel' })).toMatchObject({
      count: 1,
      to: 'satchel',
    });
    expect(click({ ...withdraw, pileId: 'gone', count: 4 })).toBeNull();
  });

  it('sends nothing but the open while the chest is busy', () => {
    expect(click({ type: 'deposit-gold', amount: 1 }, true)).toBeNull();
  });

  it('unlocks only the next slot and the next gold capacity', () => {
    expect(click({ type: 'unlock-slot', slot: 6 })).toMatchObject({ op: 'unlock-slot', slot: 6 });
    expect(click({ type: 'unlock-slot', slot: 7 })).toBeNull();
    expect(click({ type: 'unlock-gold', phase: 1 })).toMatchObject({ phase: 1 });
    expect(click({ type: 'unlock-gold', phase: 2 })).toBeNull();
  });

  it("prices slots and expansions as the game's client does", () => {
    expect(chestSlotPrice(4)).toBeNull();
    expect(chestSlotPrice(5)).toBe(20_000);
    expect(chestSlotPrice(6)).toBe(80_000);
    expect(chestSlotPrice(41)).toBeNull();
    expect(chestExpansionPrice(1)).toBe(250_000);
  });
});
