import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import { describe, expect, it } from 'vitest';

function startSession() {
  let listener: (message: GameMessage) => void = () => undefined;
  const session = new GameSession(
    {
      onMessage: (next) => {
        listener = next;

        return () => undefined;
      },
    },
    () => undefined,
  );
  const send = (message: GameMessage) => listener(message);
  send({ type: 'welcome', playerId: 7 });

  return { session, send };
}

const SELF = {
  id: 7,
  kind: 'player',
  outfitId: 129,
  outfitColors: { head: 1, body: 2, legs: 3, feet: 4 },
  outfitAddons: 3,
  mountId: 387,
};
const ROD = { itemId: 100, equippedItemId: 101, count: 1, name: 'glacial rod', weight: 10 };
const COINS = { itemId: 3031, count: 40, name: 'gold coin', weight: 1 };

describe('the player’s look', () => {
  it('comes with the own creature and follows an outfit change', () => {
    const { session, send } = startSession();
    send({ type: 'creature-appear', creature: { ...SELF, id: 8 } });
    expect(session.snapshot.outfit).toBeNull();

    send({ type: 'creature-appear', creature: SELF });
    expect(session.snapshot.outfit).toEqual({
      outfitId: 129,
      colors: { head: 1, body: 2, legs: 3, feet: 4 },
      addons: 3,
      mountId: 387,
    });

    send({ type: 'creature-outfit', id: 7, outfitId: 130, addons: 0, mountId: null });
    expect(session.snapshot.outfit).toMatchObject({ outfitId: 130, addons: 0, mountId: null });

    send({ type: 'creature-outfit', id: 7, outfitId: 'none' });
    expect(session.snapshot.outfit).toMatchObject({ outfitId: 130 });
  });
});

describe('the inventory', () => {
  const inventory = {
    type: 'player-inventory',
    slots: [COINS, null],
    satchel: [null],
    equipment: { weapon: ROD, shield: null },
    gold: 5,
  };

  it('keeps every item, a worn one as it looks equipped', () => {
    const { session, send } = startSession();
    send(inventory);

    expect(session.snapshot.inventory).toMatchObject({
      equipment: {
        weapon: { itemId: 101, count: 1, stats: { name: 'glacial rod' } },
        shield: null,
      },
      backpack: [{ itemId: 3031, count: 40 }, null],
      satchel: [null],
    });
  });

  it('applies changes to a new inventory, at the sizes said', () => {
    const { session, send } = startSession();
    send(inventory);
    const before = session.snapshot.inventory;
    send({
      type: 'inventory-delta',
      changes: [
        { container: 'satchel', index: 2, item: ROD },
        { container: 'equipment', slot: 'weapon', item: null },
        { container: 'backpack', index: -1, item: ROD },
      ],
      slotCount: 1,
      satchelCount: 3,
    });

    expect(session.snapshot.inventory).not.toBe(before);
    expect(session.snapshot.inventory).toMatchObject({
      equipment: { weapon: null, shield: null },
      backpack: [{ itemId: 3031, count: 40 }],
      satchel: [null, null, { itemId: 100, count: 1 }],
    });
  });

  it('tells each item with its prices, a worn one by its kind and not its worn look', () => {
    const { session, send } = startSession();
    send(inventory);
    send({ type: 'item-values', npc: [[100, 900]], auction: [] });

    send({ type: 'analyzer-values', entries: [{ itemId: 100, mode: 'custom', value: 5 }] });

    const sheet = toCharacterSheet(session.snapshot, null);
    expect(sheet?.inventory?.equipment.weapon).toMatchObject({
      npcValue: 900,
      analyzerValue: { mode: 'custom', value: 5 },
    });
  });

  it('is told to the window only when something shown changed', () => {
    const { session, send } = startSession();
    expect(toCharacterSheet(session.snapshot, null)).toBeNull();

    send(inventory);
    const sent = toCharacterSheet(session.snapshot, null);
    expect(toCharacterSheet(session.snapshot, sent)).toBe(sent);

    send({ type: 'player-vitals', statuses: [{ id: 'twitch-loot' }, { id: 'haste' }] });
    expect(toCharacterSheet(session.snapshot, sent)?.twitchBonusIds).toEqual(['twitch-loot']);
  });
});

describe('the bestiary', () => {
  const hunts = [
    {
      id: 'rat-hunt',
      name: 'Rats',
      monsters: [{ name: 'Cave Rat', outfitId: 56, bestiaryId: 'caveRat' }],
    },
  ];

  it('tells the counts, and the hunt’s monsters only while on it', () => {
    const { session, send } = startSession();
    send({ type: 'creature-appear', creature: SELF });
    send({ type: 'hunt-catalog', hunts });
    send({ type: 'bestiary-progress', kills: { caveRat: 3 }, stages: {}, killsRequired: 2500 });
    send({ type: 'bestiary-progress', kills: { rat: 1 }, stages: { rat: 2 } });

    expect(toCharacterSheet(session.snapshot, null)).toMatchObject({
      bestiary: { kills: { caveRat: 3, rat: 1 }, stages: { rat: 2 }, killsRequired: 2500 },
      hunt: null,
    });

    send({ type: 'instance-enter', scenarioId: 'rat-hunt' });

    expect(toCharacterSheet(session.snapshot, null)?.hunt).toEqual({
      name: 'Rats',
      monsters: [{ id: 'caveRat', name: 'Cave Rat', outfitId: 56, outfitColors: null }],
      tally: null,
    });

    send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 0 });
    send({ type: 'bestiary-progress', kills: { caveRat: 5 } });

    expect(toCharacterSheet(session.snapshot, null)?.hunt?.tally).toMatchObject({
      kills: { caveRat: 2 },
    });
  });
});

describe('the Twitch link', () => {
  it('is known once the game says, and gone where there is no Twitch', () => {
    const { session, send } = startSession();
    send({ type: 'creature-appear', creature: SELF });
    expect(toCharacterSheet(session.snapshot, null)?.twitch).toBeNull();

    send({ type: 'twitch-state', available: true, linked: true, broadcast: true });
    expect(toCharacterSheet(session.snapshot, null)?.twitch).toEqual({
      isLinked: true,
      isBroadcasting: true,
    });

    send({ type: 'twitch-state', available: false, linked: false });
    expect(toCharacterSheet(session.snapshot, null)?.twitch).toBeNull();
  });
});
