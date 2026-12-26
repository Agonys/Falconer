import { createSessionState, type SessionState } from '@core/session/SessionState';
import { createBestiaryUnlockMessage } from '@main/game/bestiary/createBestiaryUnlockMessage';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import { describe, expect, it } from 'vitest';

const STATS = { killsRequired: 2500, experience: 6300 } as MonsterStats;

function stateWith(kills: number, gold: number | null): SessionState {
  return { ...createSessionState(), bestiary: { falconKnight: kills }, gold };
}

describe('the unlock message', () => {
  it('names the monster once its stage is complete and paid for', () => {
    expect(createBestiaryUnlockMessage(stateWith(7500, 1575000), 'falconKnight', STATS)).toEqual({
      type: 'bestiary-unlock',
      monsterId: 'falconKnight',
    });
  });

  it('is nothing short of kills, of gold, or of knowing either', () => {
    const create = (kills: number, gold: number | null) =>
      createBestiaryUnlockMessage(stateWith(kills, gold), 'falconKnight', STATS);

    expect(create(7499, 1575000)).toBeNull();
    expect(create(7500, 1574999)).toBeNull();
    expect(create(7500, null)).toBeNull();
    expect(
      createBestiaryUnlockMessage(stateWith(7500, 1575000), 'falconKnight', undefined),
    ).toBeNull();
  });
});
