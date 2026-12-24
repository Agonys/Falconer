import type { GameMessage } from '@core/protocol/messageTypes';
import type { DailyBossRoom } from './DailyBossRoom';

/** What the player asked of the room they are in. */
export type BossRoomAction =
  | { type: 'privacy'; isPublic: boolean; password?: string }
  | { type: 'stars'; stars: number }
  | { type: 'invite'; name: string }
  | { type: 'say'; text: string }
  | { type: 'ready'; isReady: boolean }
  | { type: 'start' }
  | { type: 'kick'; characterId: number };

/** As the game's own fields take them. */
const PASSWORD_MAX_LENGTH = 16;
const NAME_MAX_LENGTH = 32;
const CHAT_MAX_LENGTH = 160;

function createHostMessage(room: DailyBossRoom, action: BossRoomAction): GameMessage | null {
  if (room.hostId !== room.youId) return null;

  switch (action.type) {
    case 'privacy': {
      const password = action.password?.trim().slice(0, PASSWORD_MAX_LENGTH);

      // An empty password removes the one set.
      return {
        type: 'daily-boss-privacy',
        isPublic: action.isPublic,
        ...(password !== undefined && { password }),
      };
    }
    case 'invite': {
      const name = action.name.trim().slice(0, NAME_MAX_LENGTH);

      return name ? { type: 'daily-boss-invite', name } : null;
    }
    case 'start':
      return room.members.every(({ isReady }) => isReady) ? { type: 'daily-boss-start' } : null;
    case 'kick': {
      const { characterId } = action;
      const isOther = room.members.some((member) => member.characterId === characterId);

      return isOther && characterId !== room.youId
        ? { type: 'daily-boss-kick', characterId }
        : null;
    }
    default:
      return null;
  }
}

/**
 * The one message of a click in the room, as the game's own window would send it; null when its
 * window wouldn't offer the click. `unlockedStars`: of the room's boss, null while unknown.
 */
export function createBossRoomMessage(
  room: DailyBossRoom | null,
  unlockedStars: number | null,
  action: BossRoomAction,
): GameMessage | null {
  if (!room) return null;
  if (action.type === 'say') {
    const text = action.text.trim().slice(0, CHAT_MAX_LENGTH);

    return text ? { type: 'daily-boss-say', text } : null;
  }
  if (room.isDeparting) return null;

  switch (action.type) {
    case 'stars': {
      const { stars } = action;
      const isUnlocked = unlockedStars !== null && stars >= 0 && stars <= unlockedStars;

      return isUnlocked ? { type: 'daily-boss-stars', stars } : null;
    }
    case 'ready':
      // The host is always ready: their button is Start.
      return room.hostId === room.youId
        ? null
        : { type: 'daily-boss-ready', ready: action.isReady };
    default:
      return createHostMessage(room, action);
  }
}
