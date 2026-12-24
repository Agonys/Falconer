import type { GameMessage } from '@core/protocol/messageTypes';
import type { DailyBossInvite, DailyBossStartCall } from './DailyBossNotices';
import type { DailyBossRoom } from './DailyBossRoom';
import { isRoomWaitingOnYou } from './followStartCall';

/** What the player can click on a notice about a boss room. */
export type BossNoticeAnswer =
  | 'join-invite'
  | 'decline-invite'
  | 'start-fight'
  | 'cancel-start'
  | 'dismiss-change';

interface Notices {
  dailyBossInvite: DailyBossInvite | null;
  dailyBossStartCall: DailyBossStartCall | null;
  dailyBossRoom: DailyBossRoom | null;
}

interface Answered {
  /** The one message the click sends; null when there is nothing to tell the game. */
  message: GameMessage | null;
  /** The notices after it: a second click sends nothing. */
  notices: Partial<Omit<Notices, 'dailyBossRoom'>>;
}

/** The player's click on a boss room notice; null when what it answers is gone. */
export function answerBossNotice(state: Notices, answer: BossNoticeAnswer): Answered | null {
  const { dailyBossInvite: invite, dailyBossStartCall: call, dailyBossRoom: room } = state;

  switch (answer) {
    case 'join-invite':
      if (!invite) return null;

      return {
        message: { type: 'daily-boss-join', roomId: invite.roomId, bossId: invite.bossId },
        notices: { dailyBossInvite: null },
      };
    case 'decline-invite':
      // As the game does: the invitation is only dropped, the server isn't told.
      return invite ? { message: null, notices: { dailyBossInvite: null } } : null;
    case 'start-fight':
      if (!call || call.change || !room || !isRoomWaitingOnYou(room)) return null;

      return { message: { type: 'daily-boss-start' }, notices: { dailyBossStartCall: null } };
    case 'cancel-start':
    case 'dismiss-change':
      return call ? { message: null, notices: { dailyBossStartCall: null } } : null;
  }
}
