import { Logger } from '@renderer/utils/Logger';
import type { BossNoticeAnswer, BossRoomAction } from '@shared/views/DailyBosses';

export type AdventureTab = 'hunts' | 'bosses';

/** The game answers in some 300 ms; past this the screen offers to ask again. */
const ANSWER_WAIT_MS = 5000;
/** A room's answer comes in some 200 ms: until then a second click would ask twice. */
const ROOM_WAIT_MS = 1500;

/** Which sub-tab each character's Adventures screen shows, kept while the app runs. */
class AdventurePages {
  private tabs = $state<Record<string, AdventureTab>>({});
  private askedForBosses = $state<Record<string, boolean>>({});
  private openBosses = $state<Record<string, string | null>>({});
  private askedForRoom = $state<Record<string, boolean>>({});

  reset(characterId: string): void {
    delete this.tabs[characterId];
    delete this.openBosses[characterId];
  }

  tab(characterId: string): AdventureTab {
    return this.tabs[characterId] ?? 'hunts';
  }

  /** A sub-tab put back by Back or Forward: nothing is asked here. */
  show(characterId: string, tab: AdventureTab): void {
    this.tabs[characterId] = tab;
  }

  showHunts(characterId: string): void {
    this.tabs[characterId] = 'hunts';
  }

  /** The player's click on the "Bosses" sub-tab: one `daily-boss-open`. */
  showBosses(characterId: string, slotId: string): void {
    this.tabs[characterId] = 'bosses';
    this.loadBosses(slotId);
  }

  /** The bosses were asked for a moment ago. */
  isAskedForBosses(slotId: string): boolean {
    return this.askedForBosses[slotId] ?? false;
  }

  /** The player's click that shows the bosses: one `daily-boss-open`, for them as they are now. */
  loadBosses(slotId: string): void {
    this.askedForBosses[slotId] = true;
    setTimeout(() => (this.askedForBosses[slotId] = false), ANSWER_WAIT_MS);
    window.falconer
      .invoke('game-views:daily-bosses-open', { slotId })
      .catch((error: unknown) => Logger.error('daily bosses not asked', error));
  }

  /** The boss whose details the character's Bosses shows; null: the list. */
  openBoss(characterId: string): string | null {
    return this.openBosses[characterId] ?? null;
  }

  showBoss(characterId: string, bossId: string | null): void {
    this.openBosses[characterId] = bossId;
  }

  /** A room was asked for a moment ago: its buttons wait. */
  isAskedForRoom(slotId: string): boolean {
    return this.askedForRoom[slotId] ?? false;
  }

  /** The player's click on "Open a room": one `daily-boss-create`. */
  createRoom(slotId: string, bossId: string, isPublic: boolean): void {
    this.askForRoom(
      slotId,
      window.falconer.invoke('game-views:boss-room-create', { slotId, bossId, isPublic }),
    );
  }

  /** The player's click on a room's "Join": one `daily-boss-join`. */
  joinRoom(slotId: string, bossId: string, roomId: string, password?: string): void {
    const request = { slotId, bossId, roomId, password };
    this.askForRoom(slotId, window.falconer.invoke('game-views:boss-room-join', request));
  }

  /** The player's click on "Leave the room": one `daily-boss-leave`. */
  leaveRoom(slotId: string): void {
    this.askForRoom(slotId, window.falconer.invoke('game-views:boss-room-leave', { slotId }));
  }

  /** A click that changes the room's state (ready, privacy, start, remove): one message. */
  changeRoom(slotId: string, action: BossRoomAction): void {
    this.askForRoom(slotId, this.invokeRoomAction(slotId, action));
  }

  /** A click that only adds to the room (chat, invite, stars): one message, no wait after it. */
  tellRoom(slotId: string, action: BossRoomAction): void {
    this.invokeRoomAction(slotId, action).catch((error: unknown) =>
      Logger.error('room not told', error),
    );
  }

  /** The player's click on a boss room notice: at most one message. */
  answerNotice(slotId: string, answer: BossNoticeAnswer): void {
    window.falconer
      .invoke('game-views:boss-notice-answer', { slotId, answer })
      .catch((error: unknown) => Logger.error('boss notice not answered', error));
  }

  private invokeRoomAction(slotId: string, action: BossRoomAction): Promise<unknown> {
    return window.falconer.invoke('game-views:boss-room-action', { slotId, action });
  }

  private askForRoom(slotId: string, sent: Promise<unknown>): void {
    this.askedForRoom[slotId] = true;
    setTimeout(() => (this.askedForRoom[slotId] = false), ROOM_WAIT_MS);
    sent.catch((error: unknown) => Logger.error('room not asked', error));
  }
}

export const adventurePages = new AdventurePages();
