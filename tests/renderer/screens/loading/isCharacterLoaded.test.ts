import { isCharacterLoaded } from '@renderer/screens/loading/isCharacterLoaded';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import { describe, expect, it } from 'vitest';

const inGame = { stats: { health: 1 } } as InGameCharacter;
const statusOf = (state: OwnConnectionStatus['state']) => ({ state }) as OwnConnectionStatus;

describe('isCharacterLoaded', () => {
  it('needs our socket in the game and the character said', () => {
    expect(isCharacterLoaded(statusOf('in-game'), inGame)).toBe(true);
    expect(isCharacterLoaded(statusOf('in-game'), undefined)).toBe(false);
    expect(isCharacterLoaded(statusOf('in-game'), { stats: null } as InGameCharacter)).toBe(false);
  });

  it('ignores what was said before while our socket is not in', () => {
    expect(isCharacterLoaded(statusOf('authenticating'), inGame)).toBe(false);
    expect(isCharacterLoaded(statusOf('closed'), inGame)).toBe(false);
    expect(isCharacterLoaded(undefined, inGame)).toBe(false);
  });
});
