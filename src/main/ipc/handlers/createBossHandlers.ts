import type { BossService } from '@main/game/bosses/BossService';
import type { InvokeHandlers } from '@main/ipc/createInvokeHandlers';
import type { BossNoticeAnswer, BossRoomAction } from '@shared/views/DailyBosses';
import { isSlotRequest } from './isSlotRequest';

type BossChannel =
  | 'game-views:daily-bosses-open'
  | 'game-views:boss-notice-answer'
  | 'game-views:boss-room-create'
  | 'game-views:boss-room-join'
  | 'game-views:boss-room-leave'
  | 'game-views:boss-room-action';

function isBossRoomCreateRequest(
  request: unknown,
): request is { slotId: string; bossId: string; isPublic: boolean } {
  const { bossId, isPublic } = Object(request) as { bossId?: unknown; isPublic?: unknown };

  return isSlotRequest(request) && typeof bossId === 'string' && typeof isPublic === 'boolean';
}

function isBossRoomJoinRequest(
  request: unknown,
): request is { slotId: string; bossId: string; roomId: string; password?: string } {
  const { bossId, roomId, password } = Object(request) as Record<string, unknown>;

  return (
    isSlotRequest(request) &&
    typeof bossId === 'string' &&
    typeof roomId === 'string' &&
    (password === undefined || typeof password === 'string')
  );
}

function isBossRoomAction(action: unknown): action is BossRoomAction {
  const { type, isPublic, password, stars, name, text, isReady, characterId } = Object(
    action,
  ) as Record<string, unknown>;

  switch (type) {
    case 'privacy':
      return (
        typeof isPublic === 'boolean' && (password === undefined || typeof password === 'string')
      );
    case 'stars':
      return Number.isInteger(stars);
    case 'invite':
      return typeof name === 'string';
    case 'say':
      return typeof text === 'string';
    case 'ready':
      return typeof isReady === 'boolean';
    case 'kick':
      return Number.isInteger(characterId);
    default:
      return type === 'start';
  }
}

function isBossRoomActionRequest(
  request: unknown,
): request is { slotId: string; action: BossRoomAction } {
  return (
    isSlotRequest(request) && isBossRoomAction((Object(request) as { action?: unknown }).action)
  );
}

const BOSS_NOTICE_ANSWERS: Record<BossNoticeAnswer, true> = {
  'join-invite': true,
  'decline-invite': true,
  'start-fight': true,
  'cancel-start': true,
  'dismiss-change': true,
};

function isBossNoticeRequest(
  request: unknown,
): request is { slotId: string; answer: BossNoticeAnswer } {
  const { answer } = Object(request) as { answer?: unknown };

  return (
    isSlotRequest(request) &&
    typeof answer === 'string' &&
    Object.hasOwn(BOSS_NOTICE_ANSWERS, answer)
  );
}

export function createBossHandlers(bosses: BossService): InvokeHandlers<BossChannel> {
  return {
    'game-views:daily-bosses-open': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        bosses.openList(slotId);

        return undefined;
      },
    },
    'game-views:boss-notice-answer': {
      isValidRequest: isBossNoticeRequest,
      handle: ({ slotId, answer }) => {
        bosses.answerNotice(slotId, answer);

        return undefined;
      },
    },
    'game-views:boss-room-create': {
      isValidRequest: isBossRoomCreateRequest,
      handle: ({ slotId, bossId, isPublic }) => {
        bosses.createRoom(slotId, bossId, isPublic);

        return undefined;
      },
    },
    'game-views:boss-room-join': {
      isValidRequest: isBossRoomJoinRequest,
      handle: ({ slotId, bossId, roomId, password }) => {
        bosses.joinRoom(slotId, bossId, roomId, password);

        return undefined;
      },
    },
    'game-views:boss-room-leave': {
      isValidRequest: isSlotRequest,
      handle: ({ slotId }) => {
        bosses.leaveRoom(slotId);

        return undefined;
      },
    },
    'game-views:boss-room-action': {
      isValidRequest: isBossRoomActionRequest,
      handle: ({ slotId, action }) => {
        bosses.askRoom(slotId, action);

        return undefined;
      },
    },
  };
}
