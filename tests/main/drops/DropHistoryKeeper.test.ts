import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import {
  DropHistoryKeeper,
  MAX_GAP_MS,
  NOTIFY_DELAY_MS,
  SAVE_DELAY_MS,
} from '@main/drops/DropHistoryKeeper';
import { sanitizeDropHistory } from '@main/drops/sanitizeDropHistory';
import { CharacterReporter } from '@main/game/CharacterReporter';
import { JsonFileStore } from '@main/stores/JsonFileStore';
import { HEARD_STEP_MS, RECENT_DROPS_MS } from '@shared/views/DropHistory';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const HUNT: GameMessage = {
  type: 'hunt-catalog',
  hunts: [{ id: 'den', name: 'Den', loot: [{ itemId: 7, name: 'gem', rarity: 'rare' }] }],
};

let folder: string;
const file = () => join(folder, 'drop-history.json');
const openKeeper = () => new DropHistoryKeeper(new JsonFileStore(file(), sanitizeDropHistory));

/** One connection of a character, told what every one is told on entering. */
function connect(keeper: DropHistoryKeeper, name: string, startedAt = 1000) {
  let send: (message: GameMessage) => void = () => undefined;
  const report = new CharacterReporter(
    'view',
    () => undefined,
    () => undefined,
    keeper,
  ).followSession();
  new GameSession(
    {
      onMessage: (listener) => {
        send = listener;

        return () => undefined;
      },
    },
    report,
  );
  send({ type: 'welcome', playerId: 5 });
  send({ type: 'creature-appear', creature: { id: 5, name } });
  send(HUNT);
  send({ type: 'item-values', npc: [[7, 50]], auction: [] });
  send({ type: 'instance-enter', scenarioId: 'den' });
  send({ type: 'hunt-analyzer-session', startedAt, durationMs: 0 });

  return send;
}

const drop = (uid: number, count = 1, itemId = 7): GameMessage => ({
  type: 'loot-drop',
  item: { uid, itemId, count, name: 'gem' },
});

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'drops-'));
  vi.useFakeTimers();
  vi.setSystemTime(100_000);
});
afterEach(() => {
  vi.useRealTimers();
  rmSync(folder, { recursive: true, force: true });
});

describe('DropHistoryKeeper', () => {
  it('records a drop with the rarity of the hunt and the price, once per two connections', () => {
    const keeper = openKeeper();
    const first = connect(keeper, 'Ana');
    const second = connect(keeper, 'Ana');
    first(drop(1, 3));
    second(drop(1, 3));
    first(drop(2));

    const [ana] = keeper.view().characters;
    expect(ana?.allTime).toEqual([{ itemId: 7, rarity: 'rare', count: 4 }]);
    expect(ana?.hunt).toEqual([{ itemId: 7, rarity: 'rare', count: 4 }]);
    expect(keeper.view().recent).toHaveLength(2);
    expect(keeper.view().recent[0]).toMatchObject({ character: 'Ana', at: 100_000 });
    expect(keeper.view().items[7]?.npcValue).toBe(50);
  });

  it('starts "this hunt" again with a newer hunt, keeping all time', () => {
    const keeper = openKeeper();
    connect(keeper, 'Ana', 1000)(drop(1));
    connect(keeper, 'Ana', 2000);

    expect(keeper.view().characters[0]).toMatchObject({ huntStartedAt: 2000, hunt: [] });
    expect(keeper.view().characters[0]?.allTime[0]?.count).toBe(1);
  });

  it('writes after a while, or when flushed, and reads it back after a restart', () => {
    const keeper = openKeeper();
    const heard = vi.fn();
    keeper.onChange(heard);
    const send = connect(keeper, 'Ana');
    send(drop(1));
    vi.advanceTimersByTime(NOTIFY_DELAY_MS);
    expect(heard).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(openKeeper().view()).toEqual(keeper.view());

    send(drop(2));
    keeper.flush();
    expect(openKeeper().view().characters[0]?.allTime[0]?.count).toBe(2);
  });

  it('starts empty from a corrupt file, and leaves out what cannot be read', () => {
    writeFileSync(file(), '{"characters": [');
    expect(openKeeper().view().characters).toEqual([]);

    writeFileSync(file(), JSON.stringify({ characters: [null, { character: 'Ana' }], recent: 3 }));
    expect(openKeeper().view()).toMatchObject({
      characters: [{ character: 'Ana', allTime: [], hunt: [] }],
      recent: [],
    });
  });

  it('keeps single drops for a few minutes only', () => {
    const keeper = openKeeper();
    const send = connect(keeper, 'Ana');
    send(drop(1));
    vi.advanceTimersByTime(RECENT_DROPS_MS);
    send(drop(2, 5));

    expect(keeper.view().recent.map(({ count }) => count)).toEqual([5]);
  });

  it('counts the time it heard the hunt run, not the silences nor after its end', () => {
    const keeper = openKeeper();
    const send = connect(keeper, 'Ana');
    const hear = (ms: number) => {
      vi.advanceTimersByTime(ms);
      send({ type: 'creature-hit', attackerId: 5, value: 1 });
    };
    const counted = () => keeper.view().characters[0]?.huntCountedMs;

    send(drop(1));
    hear(HEARD_STEP_MS);
    hear(HEARD_STEP_MS);
    expect(counted()).toBe(2 * HEARD_STEP_MS);

    hear(MAX_GAP_MS + 1);
    expect(counted()).toBe(2 * HEARD_STEP_MS);

    vi.advanceTimersByTime(3000);
    send({ type: 'instance-enter', scenarioId: 'main-city' });
    expect(counted()).toBe(2 * HEARD_STEP_MS + 3000);
    hear(HEARD_STEP_MS);
    expect(counted()).toBe(2 * HEARD_STEP_MS + 3000);
  });
});
