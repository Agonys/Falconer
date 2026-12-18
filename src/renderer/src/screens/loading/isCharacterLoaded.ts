import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';

/**
 * Our socket is in the game and has said how the character is. What was said before (by the
 * slot's page, or an earlier socket) doesn't count while it isn't in.
 */
export function isCharacterLoaded(
  status: OwnConnectionStatus | undefined,
  inGame: InGameCharacter | undefined,
): boolean {
  return status?.state === 'in-game' && Boolean(inGame?.stats);
}
