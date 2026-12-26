import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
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
  send({ type: 'welcome', playerId: 7 });
  // A sheet is told only once the character is known.
  send({ type: 'creature-appear', creature: { id: 7, kind: 'player', outfitId: 129 } });
  send({ type: 'bestiary-progress', kills: {} });

  return { session, send: (message: GameMessage) => send(message) };
}

const monster = (bestiaryId: string) => ({ name: bestiaryId, outfitId: 1, bestiaryId });
const hunt = (id: string, ...species: string[]) => ({
  id,
  name: id,
  monsters: species.map(monster),
});

const CATALOG = {
  type: 'hunt-catalog',
  hunts: [
    hunt('rat-hunt', 'rat', 'caveRat'),
    hunt('troll-hunt', 'troll', 'rat'),
    hunt('orc-hunt', 'orc', 'troll'),
    hunt('elf-hunt', 'elf'),
  ],
};

function onRoute(current: number) {
  const stops = ['rat-hunt', 'troll-hunt', 'orc-hunt'].map((huntId) => ({ huntId, tier: 2 }));

  return {
    type: 'hunt-route-run',
    run: { stops, current, changing: false, lapAt: 1, lapTotal: 3, leader: null },
  };
}

function routeIds(session: GameSession): string[] | undefined {
  return toCharacterSheet(session.snapshot, null)?.routeMonsters.map(({ id }) => id);
}

describe('the route bestiary', () => {
  it('lists the other stops’ monsters from the next one on, each once', () => {
    const { session, send } = startSession();
    send(CATALOG);
    send({ type: 'instance-enter', scenarioId: 'troll-hunt' });
    send(onRoute(1));

    expect(routeIds(session)).toEqual(['orc', 'caveRat']);
  });

  it('skips the current stop outside its hunt, as the game does', () => {
    const { session, send } = startSession();
    send(CATALOG);
    send(onRoute(0));

    expect(routeIds(session)).toEqual(['troll', 'rat', 'orc']);
  });

  it('is empty without a route and once it ends', () => {
    const { session, send } = startSession();
    send(CATALOG);
    expect(routeIds(session)).toEqual([]);

    send(onRoute(0));
    send({ type: 'hunt-route-run', run: null });
    expect(routeIds(session)).toEqual([]);
  });
});
