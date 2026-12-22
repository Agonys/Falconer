import {
  createAutoLootMessage,
  createDispatchMessage,
  createImportLootMessage,
  createMarkMessage,
  createSellRulesMessage,
  findDispatchReach,
} from '@core/dispatch/dispatchMessages';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import { buildDispatchRows } from '@shared/dispatchLoot/buildDispatchRows';
import { buildLootPresetRows } from '@shared/dispatchLoot/buildLootPresetRows';
import { chooseNextDestination, whyCannotGo } from '@shared/dispatchLoot/chooseDestination';
import { findBulkChoices } from '@shared/dispatchLoot/findBulkChoices';
import { getDispatchTotals } from '@shared/dispatchLoot/getDispatchTotals';
import { describe, expect, it, vi } from 'vitest';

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

let uid = 0;
function item(itemId: number, count: number, extra: object = {}) {
  uid += 1;

  return { uid, itemId, count, name: `item ${itemId}`, ...extra };
}

/** A backpack with: a sellable stack, a locked copy of it, a creature product, an imbued item. */
function startWithBackpack() {
  const started = startSession();
  started.send({
    type: 'item-values',
    npc: [
      [100, 50],
      [200, 7],
      [300, 1000],
      [3031, 1],
    ],
    auction: [],
  });
  started.send({
    type: 'player-inventory',
    equipment: {},
    satchel: [item(100, 90)],
    slots: [
      item(100, 3),
      item(100, 2, { sellLocked: true }),
      item(200, 10),
      item(300, 1, { imbuements: [] }),
      item(400, 1),
      item(300, 1, { tier: 1 }),
      item(3031, 500),
      null,
    ],
  });
  started.send({
    type: 'quick-sell-update',
    itemIds: [100, 200],
    routes: [[200, 'guild']],
    guildItemIds: [200],
  });

  return started;
}

function readRows(session: GameSession) {
  const sheet = toCharacterSheet(session.snapshot, null);
  if (!sheet?.inventory) throw new Error('no inventory');

  return buildDispatchRows(sheet.inventory.backpack, sheet.dispatch);
}

describe('dispatch rows', () => {
  it('lists the backpack by kind, without coins, keeping protected copies back', () => {
    const { session } = startWithBackpack();

    expect(
      readRows(session).map(({ item: { itemId }, counts, isMarked, destination }) => ({
        itemId,
        counts,
        isMarked,
        destination,
      })),
    ).toEqual([
      // The locked copies are stored, never sold; the satchel's aren't counted.
      { itemId: 100, counts: { sell: 3, depot: 5, guild: 0 }, isMarked: true, destination: 'sell' },
      {
        itemId: 200,
        counts: { sell: 10, depot: 10, guild: 10 },
        isMarked: true,
        destination: 'guild',
      },
      // The imbued copy goes nowhere, the tiered one to the depot alone.
      {
        itemId: 300,
        counts: { sell: 0, depot: 1, guild: 0 },
        isMarked: false,
        destination: 'depot',
      },
      {
        itemId: 400,
        counts: { sell: 0, depot: 1, guild: 0 },
        isMarked: false,
        destination: 'depot',
      },
    ]);
  });

  it('totals the marked items, and the gold of the sold ones alone', () => {
    const { session } = startWithBackpack();

    expect(getDispatchTotals(readRows(session))).toEqual({ count: 13, gold: 150 });
  });

  it('cycles a click through the places the item can go, then takes the mark off', () => {
    const { session } = startWithBackpack();
    const [sword, product] = readRows(session);
    if (!sword || !product) throw new Error('no rows');

    expect(chooseNextDestination(sword, true)).toBe('depot');
    expect(chooseNextDestination({ ...sword, destination: 'depot' }, true)).toBeNull();
    expect(chooseNextDestination({ ...product, destination: 'depot' }, true)).toBe('guild');
    expect(chooseNextDestination({ ...product, destination: 'depot' }, false)).toBeNull();
    expect(whyCannotGo(product, 'guild', false)).toBe('You are not in a guild');
  });
});

describe('dispatch state', () => {
  it('turns the cooldown the game tells into a time', () => {
    vi.useFakeTimers({ now: 1000 });
    const { session, send } = startSession();
    send({ type: 'hunt-quick-sell-state', remainingMs: 5000, previewMs: 0, timerMs: 2000 });
    send({ type: 'hunt-sell-rules', rules: { onCapacityFull: true, everyHalfHour: false } });
    vi.useRealTimers();

    expect(session.snapshot.dispatch).toMatchObject({
      cooldownEndsAt: 6000,
      sellTimerEndsAt: 3000,
      preview: null,
      sellRules: { onCapacityFull: true, everyHalfHour: false },
    });
  });

  it('ignores a mark list with a wrong route', () => {
    const { session, send } = startSession();
    send({ type: 'quick-sell-update', itemIds: [1], routes: [[1, 'bin']] });

    expect(session.snapshot.dispatch.markedItemIds).toBeNull();
  });
});

describe('dispatch messages', () => {
  it('sells at the shop in the city, sends a courier from a hunt or boss run', () => {
    expect(findDispatchReach('main-city', [])).toBe('city');
    expect(findDispatchReach('rat-hunt', ['rat-hunt'])).toBe('hunt');
    expect(findDispatchReach('boss-someone', [])).toBe('hunt');
    expect(findDispatchReach('infinite-tower', ['rat-hunt'])).toBeNull();
    expect(createDispatchMessage('city', 9000, 0)).toEqual({ type: 'shop-quick-sell' });
    expect(createDispatchMessage('hunt', null, 0)).toEqual({ type: 'hunt-quick-sell' });
  });

  it('sends nothing while cooling down or out of reach', () => {
    expect(createDispatchMessage('hunt', 9000, 0)).toBeNull();
    expect(createDispatchMessage(null, null, 0)).toBeNull();
  });

  it('builds the mark and rule messages as the game does', () => {
    expect(createMarkMessage(7, 'sell')).toEqual({
      type: 'quick-sell-configure',
      itemId: 7,
      enabled: true,
      destination: 'sell',
    });
    expect(createMarkMessage(7, null)).toEqual({
      type: 'quick-sell-configure',
      itemId: 7,
      enabled: false,
    });
    expect(createSellRulesMessage({ onCapacityFull: false, everyHalfHour: true })).toEqual({
      type: 'set-hunt-sell-rules',
      rules: { onCapacityFull: false, everyHalfHour: true },
    });
  });
});

describe('item materials', () => {
  it('names imbuement materials and creature products, the first winning', () => {
    const { session, send } = startWithBackpack();
    send({ type: 'imbuement-materials', items: [200] });
    send({
      type: 'market-items',
      items: [
        { itemId: 100, category: 24 },
        { itemId: 200, category: 24 },
        { itemId: 400, category: 1 },
      ],
    });
    const sheet = toCharacterSheet(session.snapshot, null);
    // Also for what isn't carried: the hunt's loot.
    expect(sheet?.imbuementMaterialIds).toEqual([200]);
    expect(sheet?.creatureProductIds).toEqual([100, 200]);
    const backpack = sheet?.inventory?.backpack;
    const materials = new Map(backpack?.map((slot) => [slot?.itemId, slot?.material]));

    expect([100, 200, 400].map((id) => materials.get(id))).toEqual([
      'creature',
      'imbuement',
      undefined,
    ]);
  });
});

describe('loot preset', () => {
  it('builds the whole list for one item, and nothing before the game said it', () => {
    const { session, send } = startSession();
    expect(createAutoLootMessage(session.snapshot.dispatch.disabledLootIds, [7], false)).toBeNull();

    send({ type: 'auto-loot-update', disabledItemIds: [1, 2] });
    const { disabledLootIds } = session.snapshot.dispatch;

    expect(createAutoLootMessage(disabledLootIds, [7], false)).toEqual({
      type: 'set-auto-loot',
      disabledItemIds: [1, 2, 7],
    });
    expect(createAutoLootMessage(disabledLootIds, [1], true)).toEqual({
      type: 'set-auto-loot',
      disabledItemIds: [2],
    });
  });

  it('ignores a wrong list', () => {
    const { session, send } = startSession();
    send({ type: 'auto-loot-update', disabledItemIds: ['1'] });

    expect(session.snapshot.dispatch.disabledLootIds).toBeNull();
  });

  it('says what each drop does, and where it can go', () => {
    const { session, send } = startWithBackpack();
    send({ type: 'auto-loot-update', disabledItemIds: [200] });
    const loot = [3031, 100, 200, 100, 500].map((itemId) => ({
      itemId,
      name: `item ${itemId}`,
      rarity: 'common' as const,
    }));
    const preset = toCharacterSheet(session.snapshot, null)?.dispatch ?? null;
    const rows = buildLootPresetRows(loot, preset, { 100: 50, 200: 7 });

    expect(rows.map((row) => [row.itemId, row.isCoin, row.isTaken, row.destination])).toEqual([
      [3031, true, true, null],
      [100, false, true, 'sell'],
      [200, false, false, 'guild'],
      [500, false, true, null],
    ]);
    expect(rows[1]?.blocked).toMatchObject({ sell: null, depot: null });
    expect(rows[1]?.blocked.guild).not.toBeNull();
    expect(rows[3]?.blocked.sell).not.toBeNull();
  });

  it('knows nothing before the game said it', () => {
    const [row] = buildLootPresetRows([{ itemId: 1, name: 'a', rarity: 'rare' }], null, {});

    expect(row).toMatchObject({ isTaken: null, destination: null });
    expect(row?.blocked.depot).not.toBeNull();
  });
});

describe('loot bulk buttons', () => {
  it('changes the listed items alone in the list of those not picked up', () => {
    expect(createAutoLootMessage([1, 2, 9], [2, 3], false)).toMatchObject({
      disabledItemIds: [1, 9, 2, 3],
    });
    expect(createAutoLootMessage([1, 2, 9], [2, 3], true)).toMatchObject({
      disabledItemIds: [1, 9],
    });
  });

  it('imports the chosen items with what they already do about pick up', () => {
    expect(createImportLootMessage([2], [1, 2], 'depot', 3)).toEqual({
      type: 'import-loot-config',
      entries: [
        { itemId: 1, autoLoot: true, destination: 'depot' },
        { itemId: 2, autoLoot: false, destination: 'depot' },
      ],
      scope: { covered: 2, total: 3 },
    });
    expect(createImportLootMessage(null, [1], 'depot', 1)).toBeNull();
    expect(createImportLootMessage([], [], 'depot', 1)).toBeNull();
  });

  it('marks what may go there and does not yet, never coins', () => {
    const loot = [3031, 100, 200].map((itemId) => ({
      itemId,
      name: `item ${itemId}`,
      rarity: 'common' as const,
    }));
    const preset = {
      disabledLootIds: [],
      markedItemIds: [100],
      routes: {},
      guildItemIds: [200],
    };
    const bulk = findBulkChoices(buildLootPresetRows(loot, preset, { 100: 50 }));

    expect(bulk).toMatchObject({
      takeIds: [100, 200],
      isTakeAll: false,
      markIds: { sell: [], depot: [100, 200], guild: [200] },
      listedCount: 2,
    });
    expect(findBulkChoices(buildLootPresetRows(loot, null, {})).isKnown).toBe(false);
  });
});
