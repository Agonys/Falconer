import { describeUnlock } from '@renderer/screens/bestiary/describeUnlock';
import type { BestiaryMonster } from '@renderer/screens/bestiary/listBestiaryMonsters';
import { bestiaryUnlockCost } from '@shared/bestiary/bestiaryUnlockCost';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { MonsterStats } from '@shared/views/Cyclopedia';
import { describe, expect, it } from 'vitest';

const MONSTER: BestiaryMonster = {
  id: 'falconKnight',
  stats: { killsRequired: 2500, experience: 6300 } as MonsterStats,
  kills: 7500,
  entry: { tier: 1, progress: 5000, size: 5000, isReady: true, percent: 100 },
};

function sheetWith(gold: number | null, count = 0, isRefusal = false): CharacterSheet {
  const unlockAnswer = count > 0 ? { text: 'Refused.', isRefusal, count } : null;

  return { gold, bestiary: { unlockAnswer } } as CharacterSheet;
}

const PENDING = { monsterId: 'falconKnight', answersBefore: 0, failure: null };

describe('a stage’s unlock', () => {
  it('prices a stage as the recorded unlocks were paid', () => {
    expect(bestiaryUnlockCost(2500, 6300, 1)).toBe(1_575_000);
    expect(bestiaryUnlockCost(2500, 6300, 2)).toBe(3_150_000);
    expect(bestiaryUnlockCost(2500, 6900, 1)).toBe(1_725_000);
  });

  it('is offered only on a complete stage, and blocked short of gold', () => {
    const entry = { ...MONSTER.entry, isReady: false };

    expect(describeUnlock({ ...MONSTER, entry }, sheetWith(9e6), null)).toBeNull();
    expect(describeUnlock(MONSTER, sheetWith(9e6), null)?.blocker).toBeNull();
    expect(describeUnlock(MONSTER, sheetWith(1000), null)?.blocker).toBe(
      'Not enough gold carried: 1,000',
    );
  });

  it('waits for the answer, then shows a refusal', () => {
    expect(describeUnlock(MONSTER, sheetWith(9e6), PENDING)?.isPending).toBe(true);
    expect(describeUnlock(MONSTER, sheetWith(9e6, 1, true), PENDING)).toMatchObject({
      isPending: false,
      error: 'Refused.',
    });
    expect(describeUnlock(MONSTER, sheetWith(9e6, 1), PENDING)?.error).toBeNull();
  });
});
