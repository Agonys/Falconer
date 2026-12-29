import type { GameSession } from '@core/session/GameSession';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import { startSession } from '@tests/core/support/startSession';
import { describe, expect, it } from 'vitest';

const startAsPlayer = () =>
  startSession([
    { type: 'welcome', playerId: 7 },
    // A sheet is told only once the character is known.
    { type: 'creature-appear', creature: { id: 7, kind: 'player', outfitId: 129 } },
    { type: 'bestiary-progress', kills: {} },
  ]);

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
    const { session, send } = startAsPlayer();
    send(CATALOG);
    send({ type: 'instance-enter', scenarioId: 'troll-hunt' });
    send(onRoute(1));

    expect(routeIds(session)).toEqual(['orc', 'caveRat']);
  });

  it('skips the current stop outside its hunt, as the game does', () => {
    const { session, send } = startAsPlayer();
    send(CATALOG);
    send(onRoute(0));

    expect(routeIds(session)).toEqual(['troll', 'rat', 'orc']);
  });

  it('is empty without a route and once it ends', () => {
    const { session, send } = startAsPlayer();
    send(CATALOG);
    expect(routeIds(session)).toEqual([]);

    send(onRoute(0));
    send({ type: 'hunt-route-run', run: null });
    expect(routeIds(session)).toEqual([]);
  });
});
