import { createItemMessage } from '@core/inventory/createItemMessage';
import type { ItemPlace } from '@core/inventory/ItemClick';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { toInGameCharacter } from '@main/game/toInGameCharacter';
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

const SWORD = {
  uid: 8,
  itemId: 28540,
  count: 1,
  name: 'training sword',
  usable: true,
  trains: 'sword',
};
const TRAINING = {
  type: 'training-update',
  active: true,
  skill: 'sword',
  etaMs: 10_000,
  exercise: true,
};
const STATS = {
  type: 'player-stats',
  skillProgress: { sword: 179, fist: 0 },
  skillProgressNeeded: { sword: 1000, fist: 50 },
  magicProgress: 1,
  magicProgressNeeded: 2,
};

describe('training messages', () => {
  it('shows the training with its skill, progress and time, until it stops', () => {
    const { session, send } = startSession();
    send({ type: 'creature-appear' });
    session.snapshot.player.name = 'Sekional';

    send(STATS);
    send(TRAINING);
    expect(toInGameCharacter(session.snapshot)?.training).toEqual({
      skill: 'sword',
      percent: 17,
      etaMs: 10_000,
      isExercise: true,
    });

    send({ type: 'training-update', active: false });
    expect(toInGameCharacter(session.snapshot)?.training).toBeNull();
  });

  it('is active without a skill when the game says none', () => {
    const { session, send } = startSession();

    send({ type: 'training-update', active: true });

    expect(session.snapshot.training).toEqual({ skill: null, etaMs: null, isExercise: false });
  });
});

describe('"Use" on a training weapon', () => {
  const PLACE: ItemPlace = { container: 'backpack', index: 0 };

  function click(isInTown: boolean, depot?: null[], place = PLACE) {
    const { session, send } = startSession();
    send({ type: 'player-inventory', slots: [SWORD], satchel: [SWORD], equipment: {} });
    const inventory = session.snapshot.inventory;
    if (!inventory) throw new Error('no inventory');

    return createItemMessage(
      { ...inventory, depot },
      { place, uid: SWORD.uid },
      { type: 'use' },
      undefined,
      isInTown,
    );
  }

  it('sends one equip-item from the bag it is in', () => {
    expect(click(true)).toEqual({
      type: 'equip-item',
      ref: { container: 'backpack', index: 0 },
    });
    expect(click(true, undefined, { container: 'satchel', index: 0 })).toEqual({
      type: 'equip-item',
      ref: { container: 'satchel', index: 0 },
    });
  });

  it('sends nothing out of town, or with the depot open', () => {
    expect(click(false)).toBeNull();
    expect(click(true, [])).toBeNull();
  });
});
