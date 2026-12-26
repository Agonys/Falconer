import { listLogoutChoices } from '@renderer/shell/panes/listLogoutChoices';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import { describe, expect, it } from 'vitest';

function choices(inGame: Partial<InGameCharacter> | null) {
  return listLogoutChoices(inGame as InGameCharacter | null).map(
    ({ label, keepHunting, keepTraining }) => [label, keepHunting, keepTraining],
  );
}

describe('listLogoutChoices', () => {
  it('has one plain way out when nothing goes on', () => {
    expect(choices(null)).toEqual([['Log out', false, false]]);
  });

  it('offers to keep hunting to a Premium account only', () => {
    const end = ['Log out and end the hunt', false, false];

    expect(choices({ huntName: 'Rats', isPremium: true })).toEqual([
      ['Log out and keep hunting', true, false],
      end,
    ]);
    expect(choices({ huntName: 'Rats', isPremium: false })).toEqual([end]);
  });

  it('offers to keep training with an exercise weapon, not in online training', () => {
    const training = { skill: null, percent: null, etaMs: null, isExercise: true };

    expect(choices({ training, isPremium: true })).toEqual([
      ['Log out and keep training', false, true],
      ['Log out and stop training', false, false],
    ]);
    expect(choices({ training: { ...training, isExercise: false }, isPremium: true })).toEqual([
      ['Log out', false, false],
    ]);
  });
});
