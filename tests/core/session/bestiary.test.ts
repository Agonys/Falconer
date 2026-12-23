import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { speciesKey, speciesName } from '@core/session/speciesKey';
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

function inHunt() {
  const started = startSession();
  started.send({ type: 'welcome', playerId: 5 });
  started.send({ type: 'bestiary-progress', kills: { cobraScout: 170, phantasm: 30 } });
  started.send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 0 });

  return started;
}

describe('kills from the bestiary', () => {
  it('counts what each species rose by during the hunt, not the counts from before', () => {
    const { session, send } = inHunt();
    send({ type: 'bestiary-progress', kills: { cobraScout: 171 } });
    send({ type: 'bestiary-progress', kills: { cobraScout: 173, phantasm: 31 } });

    expect(session.snapshot.hunt?.killsBySpecies).toEqual({ cobraScout: 3, phantasm: 1 });
  });

  it('counts a species the first list missed from 0: it was never killed', () => {
    const { session, send } = inHunt();
    send({ type: 'bestiary-progress', kills: { cobraVizier: 1 } });

    expect(session.snapshot.hunt?.killsBySpecies).toEqual({ cobraVizier: 1 });
  });

  it('counts the same count twice once', () => {
    const { session, send } = inHunt();
    send({ type: 'bestiary-progress', kills: { cobraScout: 172 } });
    send({ type: 'bestiary-progress', kills: { cobraScout: 172 } });

    expect(session.snapshot.hunt?.killsBySpecies).toEqual({ cobraScout: 2 });
  });

  it('counts nothing before the first list, outside a hunt or back in the city', () => {
    const { session, send } = startSession();
    send({ type: 'welcome', playerId: 5 });
    send({ type: 'hunt-analyzer-session', startedAt: 1, durationMs: 0 });
    send({ type: 'bestiary-progress', kills: { cobraScout: 170 } });
    expect(session.snapshot.hunt?.killsBySpecies).toEqual({});

    send({ type: 'instance-enter', scenarioId: 'main-city' });
    send({ type: 'bestiary-progress', kills: { cobraScout: 175 } });
    expect(session.snapshot.hunt?.killsBySpecies).toEqual({});
  });

  it('starts over with a new hunt', () => {
    const { session, send } = inHunt();
    send({ type: 'bestiary-progress', kills: { cobraScout: 171 } });
    send({ type: 'hunt-analyzer-session', startedAt: 2, durationMs: 0 });
    send({ type: 'bestiary-progress', kills: { cobraScout: 172 } });

    expect(session.snapshot.hunt?.killsBySpecies).toEqual({ cobraScout: 1 });
  });

  it('keeps how each monster species looks, and no player', () => {
    const { session, send } = inHunt();
    const creature = {
      id: 9,
      kind: 'monster',
      name: 'Cobra Scout',
      position: { x: 1, y: 1, z: 7 },
      direction: 'south',
      healthPercent: 100,
      outfitId: 1217,
      speed: 200,
      outfitColors: { head: 1, body: 1, legs: 102, feet: 78 },
    };
    send({ type: 'creature-appear', creature });
    send({
      type: 'creature-appear',
      creature: { ...creature, id: 10, kind: 'player', name: 'Agonys' },
    });

    expect(session.snapshot.monsterLooks).toEqual({
      cobraScout: {
        name: 'Cobra Scout',
        outfitId: 1217,
        outfitColors: { head: 1, body: 1, legs: 102, feet: 78 },
      },
    });
  });
});

describe('the bestiary’s progress', () => {
  it('keeps what is complete and what it gives, a missing bonus as none', () => {
    const { session, send } = startSession();
    send({
      type: 'bestiary-progress',
      kills: {},
      completed: 39,
      total: 270,
      bonusPercent: 44,
      damagePercent: 1,
    });

    expect(session.snapshot.bestiaryProgress).toEqual({
      completed: 39,
      total: 270,
      experiencePercent: 44,
      damagePercent: 1,
      bossLootPercent: 0,
    });
  });
});

describe('species keys', () => {
  it('keys a name as the bestiary does, and names a key back', () => {
    expect(speciesKey('Cobra Scout')).toBe('cobraScout');
    expect(speciesKey('Son of Verminor')).toBe('sonOfVerminor');
    expect(speciesKey('Phantasm')).toBe('phantasm');
    expect(speciesName('cobraScout')).toBe('Cobra Scout');
    expect(speciesName('phantasm')).toBe('Phantasm');
    expect(speciesName('sonOfVerminor')).toBe('Son of Verminor');
  });
});
