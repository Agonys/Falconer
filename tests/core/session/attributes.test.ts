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

const STATS = {
  type: 'player-stats',
  skills: { fist: 10, club: 10, sword: 99, axe: 10, distance: 10, shielding: 109, fishing: 10 },
  skillBonuses: { shielding: 2 },
  magicLevel: 13,
  magicLevelBonus: 1,
  combat: { armor: 37, defense: 60, attackMin: 126, attackMax: 173 },
  forgeDust: 366,
  forgeDustCap: 400,
};

describe('the character’s attributes', () => {
  it('reads skills with their bonuses, leaving fishing out', () => {
    const { session, send } = startSession();
    send(STATS);

    const { attributes } = session.snapshot;
    expect(attributes?.skills.map((skill) => skill.id)).not.toContain('fishing');
    expect(attributes?.skills).toContainEqual({ id: 'shielding', level: 109, bonus: 2 });
    expect(attributes?.skills.at(-1)).toEqual({ id: 'magic', level: 12, bonus: 1 });
    expect(attributes).toMatchObject({ armor: 37, bestiaryDamage: 0, forgeDust: 366 });
  });

  it('keeps what it had when a field is wrong', () => {
    const { session, send } = startSession();
    send(STATS);
    send({ ...STATS, combat: { armor: 'none' } });

    expect(session.snapshot.attributes?.armor).toBe(37);
  });
});
