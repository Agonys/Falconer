import type { GameMessage } from '@core/protocol/messageTypes';
import type { UnaskedMessage } from './UnaskedMessage';

const BOSS_SCENARIO_PREFIX = 'boss-';

/**
 * Leaves a beaten boss's room, with the message of the game's "Continue" button on its victory
 * window: once per fight, and only on a `daily-boss-victory` without `continuesTo` (with it, the
 * server moves the character itself). The one click the app makes by itself, as the player asked:
 * minimal mode has no victory window to click it on (the server waits 3 min before it moves them).
 */
export class BossLeaving {
  private isInBossRoom = false;

  /** The message to send for this one; null for every other. */
  receive(message: GameMessage): UnaskedMessage | null {
    if (message.type === 'instance-enter') {
      const { scenarioId } = message;
      this.isInBossRoom =
        typeof scenarioId === 'string' && scenarioId.startsWith(BOSS_SCENARIO_PREFIX);

      return null;
    }
    if (message.type !== 'daily-boss-victory' || !this.isInBossRoom) return null;
    if (message.continuesTo !== undefined) return null;

    this.isInBossRoom = false;

    return { type: 'leave-hunt' };
  }
}
