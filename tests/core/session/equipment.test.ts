import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';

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

  return { session, send: (message: GameMessage) => send(message) };
}

const ROD = { uid: 1, itemId: 16118, count: 1, name: 'glacial rod', slot: 'weapon' };

describe('equipment', () => {
  it('reads the weapon from the inventory', () => {
    const { session, send } = startSession();
    send({
      type: 'player-inventory',
      slots: [],
      equipment: { weapon: ROD, shield: null },
      gold: 0,
    });

    expect(session.snapshot.weapon).toEqual({
      itemId: 16118,
      name: 'glacial rod',
      usesAmmo: false,
    });
  });

  it('says an item’s tier, and what’s left of the duration of a used one', () => {
    const { session, send } = startSession();
    const legs = (remainingMs: number) => ({
      ...ROD,
      duration: { remainingMs, totalMs: 1000 },
    });
    send({
      type: 'player-inventory',
      slots: [legs(1000), legs(999), { ...ROD, tier: 0 }],
      equipment: { legs: { ...ROD, tier: 2 } },
    });

    const { inventory } = session.snapshot;
    expect(inventory?.equipment.legs?.tier).toBe(2);
    expect(inventory?.backpack.map((item) => item?.durationLeft)).toEqual([
      undefined,
      0.999,
      undefined,
    ]);
    expect(inventory?.backpack[2]?.tier).toBeUndefined();
  });

  it('follows weapon changes and ignores other slots', () => {
    const { session, send } = startSession();
    send({ type: 'player-inventory', slots: [], equipment: { weapon: ROD } });
    send({
      type: 'inventory-delta',
      changes: [
        { container: 'satchel', index: 3, item: null },
        { container: 'equipment', slot: 'ring', item: null },
      ],
    });
    expect(session.snapshot.weapon?.name).toBe('glacial rod');

    send({
      type: 'inventory-delta',
      changes: [{ container: 'equipment', slot: 'weapon', item: null }],
    });
    expect(session.snapshot.weapon).toBeNull();

    send({
      type: 'inventory-delta',
      changes: [
        {
          container: 'equipment',
          slot: 'weapon',
          item: { itemId: 3052, equippedItemId: 3089, name: 'magic sword' },
        },
      ],
    });
    expect(session.snapshot.weapon).toEqual({ itemId: 3089, name: 'magic sword', usesAmmo: false });
  });
});

describe('carried weight', () => {
  const stack = (weight: number, count = 1) => ({ itemId: 1, name: 'x', weight, count });

  it('weighs the backpack and equipment, not the satchel', () => {
    const { session, send } = startSession();
    send({
      type: 'player-inventory',
      slots: [stack(10, 90), null, stack(2000)],
      satchel: [stack(500)],
      equipment: { weapon: { ...ROD, weight: 2900 }, shield: null },
      gold: 0,
    });

    expect(session.snapshot.carried).toEqual({
      backpack: { 0: 900, 2: 2000 },
      equipment: { weapon: 2900 },
    });
  });

  it('is unknown until the inventory came', () => {
    const { session, send } = startSession();
    send({
      type: 'inventory-delta',
      changes: [{ container: 'backpack', index: 0, item: stack(5) }],
    });

    expect(session.snapshot.carried).toBeNull();
  });

  it('follows changes and a smaller backpack', () => {
    const { session, send } = startSession();
    send({ type: 'player-inventory', slots: [stack(10), stack(20), stack(30)], equipment: {} });
    send({
      type: 'inventory-delta',
      changes: [
        { container: 'backpack', index: 0, item: stack(10, 5) },
        { container: 'backpack', index: 1, item: null },
        { container: 'satchel', index: 0, item: stack(999) },
        { container: 'equipment', slot: 'ring', item: stack(80) },
      ],
      slotCount: 2,
    });

    expect(session.snapshot.carried).toEqual({
      backpack: { 0: 50, 1: 0 },
      equipment: { ring: 80 },
    });
  });
});

describe('ammo', () => {
  it('reads the ammo rules and whether the weapon shoots ammo', () => {
    const { session, send } = startSession();
    send({ type: 'ammo-rules', rules: [{ itemId: 35901, conditions: [] }, { itemId: 15793 }, {}] });
    send({
      type: 'player-inventory',
      slots: [],
      equipment: { weapon: { itemId: 27455, name: 'bow of destruction', ammoType: 'arrow' } },
    });

    expect(session.snapshot.ammoItemIds).toEqual([35901, 15793]);
    expect(session.snapshot.weapon?.usesAmmo).toBe(true);
  });
});

describe('imbuements', () => {
  it('keeps what a carried item is imbued with', () => {
    const { session, send } = startSession();
    const imbuement = {
      slot: 0,
      id: 'vampirism-1',
      name: 'Basic Vampirism',
      category: 'life-leech',
      tier: 1,
      description: 'Life leech 5%',
      remainingMs: 1000,
      totalMs: 2000,
    };
    send({
      type: 'player-inventory',
      slots: [],
      equipment: { weapon: { ...ROD, imbuements: [imbuement, { slot: 1 }] }, armor: ROD },
    });

    const { category: _, ...kept } = imbuement;
    expect(session.snapshot.inventory?.equipment.weapon?.imbuements).toEqual([kept]);
    expect(session.snapshot.inventory?.equipment.armor).not.toHaveProperty('imbuements');
  });
});
