import { answerBossNotice, type BossNoticeAnswer } from '@core/bosses/answerBossNotice';
import { type BossRoomAction, createBossRoomMessage } from '@core/bosses/createBossRoomMessage';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import { sendClick } from '@main/game/own/sendClick';

/** The player's clicks on the daily bosses and their rooms, each at most one message. */
export class BossService {
  constructor(private readonly slots: PlayingSlots) {}

  /** The click that opens Adventures' Bosses: one `daily-boss-open`. */
  openList(slotId: string): void {
    const playing = this.slots.playing(slotId);
    if (!playing?.send({ type: 'daily-boss-open', bossId: 'all' })) return;

    // As the game's window does: the rooms are counted again from the answer.
    playing.state.dailyBossRooms = {};
  }

  /** The click on "Open a room": one `daily-boss-create`. */
  createRoom(slotId: string, bossId: string, isPublic: boolean): void {
    this.sendRoomClick(slotId, { type: 'daily-boss-create', bossId, isPublic });
  }

  /** The click on a room's "Join": one `daily-boss-join`. */
  joinRoom(slotId: string, bossId: string, roomId: string, password?: string): void {
    this.sendRoomClick(slotId, {
      type: 'daily-boss-join',
      roomId,
      bossId,
      ...(password && { password }),
    });
  }

  /** The click on "Leave the room": one `daily-boss-leave`. */
  leaveRoom(slotId: string): void {
    sendClick(this.slots, slotId, { type: 'daily-boss-leave' });
  }

  /** One click in the room the character is in: at most one message. */
  askRoom(slotId: string, action: BossRoomAction): void {
    const state = this.slots.playing(slotId)?.state;
    if (!state) return;

    const { dailyBossRoom: room, dailyBosses } = state;
    const boss = dailyBosses?.bosses.find(({ id }) => id === room?.bossId);
    const message = createBossRoomMessage(room, boss?.stars ?? null, action);
    if (message) this.sendRoomClick(slotId, message);
  }

  /** The click on a notice about a boss room: at most one message. */
  answerNotice(slotId: string, answer: BossNoticeAnswer): void {
    const playing = this.slots.playing(slotId);
    const answered = playing && answerBossNotice(playing.state, answer);
    if (!playing || !answered) return;
    if (answered.message && !this.sendRoomClick(slotId, answered.message)) return;

    Object.assign(playing.state, answered.notices);
    playing.changed();
  }

  private sendRoomClick(slotId: string, message: GameMessage): boolean {
    const playing = this.slots.playing(slotId);
    if (!playing?.send(message)) return false;

    // As the game does: the last refusal goes as the next room is asked for.
    playing.state.dailyBossRefusal = null;

    return true;
  }
}
