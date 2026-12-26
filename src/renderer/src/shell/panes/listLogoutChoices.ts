import type { InGameCharacter } from '@shared/views/GameViewCharacter';

export interface LogoutChoice {
  label: string;
  hint: string;
  keepHunting: boolean;
  keepTraining: boolean;
}

function choice(label: string, hint: string, keeps: Partial<LogoutChoice> = {}): LogoutChoice {
  return { label, hint, keepHunting: false, keepTraining: false, ...keeps };
}

/**
 * The ways to log out from where the character is, as the game's "Leave the game?" dialog offers
 * them: keeping the hunt or the training going is for Premium accounts.
 */
export function listLogoutChoices(inGame: InGameCharacter | null): LogoutChoice[] {
  const isPremium = inGame?.isPremium === true;

  if (inGame?.boss) {
    return [choice('Log out', 'The run goes on until the character dies or the boss falls.')];
  }

  if (inGame?.huntName) {
    const end = choice(
      'Log out and end the hunt',
      'The character stays in the hunt for 5 seconds, where it can be killed, then leaves it.',
    );
    if (!isPremium) return [end];

    return [
      choice('Log out and keep hunting', 'Hunts on for up to 12 hours.', { keepHunting: true }),
      end,
    ];
  }

  if (inGame?.training?.isExercise) {
    const stop = choice('Log out and stop training', 'The exercise charges left are kept.');
    if (!isPremium) return [stop];

    return [
      choice('Log out and keep training', 'Trains on while the exercise weapons last.', {
        keepTraining: true,
      }),
      stop,
    ];
  }

  return [choice('Log out', 'The account stays signed in.')];
}
