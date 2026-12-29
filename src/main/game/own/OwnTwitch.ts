import type { OwnSocket } from '@core/connection/OwnSocket';
import { TwitchWatching } from '@core/connection/TwitchWatching';
import { Logger } from '@main/logging/Logger';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';

/** The connection whose player this is. */
export interface TwitchOwner {
  readonly status: OwnConnectionStatus;
  readonly isHandedBack: boolean;
  /** A newer connection has the slot, and its player. */
  readonly isReplaced: boolean;
  /** Says nothing once replaced. */
  tellStatus(): void;
}

/**
 * The slot's Twitch player as one connection sees it: wanted while its character is in the game
 * in minimal mode, unless the player turned it off, and `twitch-watching` as that player plays.
 */
export class OwnTwitch {
  /** What it tells the game, while the socket is open. */
  private watching: TwitchWatching | null = null;
  /** The slot's Twitch player plays (`setPlaying`). */
  private isPlaying = false;
  private isPlayerWanted = false;

  constructor(
    private readonly owner: TwitchOwner,
    private readonly tellWanted: (isWanted: boolean) => void,
  ) {}

  /** Its player is open. */
  get isWanted(): boolean {
    return this.isPlayerWanted;
  }

  /** As the game's own Twitch window: only while the player plays (`TwitchPlayers`). */
  open(socket: OwnSocket, name: string): void {
    const { status } = this.owner;
    this.watching = new TwitchWatching((on) => {
      status.isWatchingTwitch = on;
      if (socket.sendUnasked({ type: 'twitch-watching', on }))
        Logger.info(`${name}: twitch-watching ${on} (Twitch player ${status.slotId})`);
    });
  }

  setPlaying(isPlaying: boolean): void {
    if (this.isPlaying === isPlaying) return;

    this.isPlaying = isPlaying;
    this.follow();
  }

  /** The connection changed: tells its status, the game, and opens or closes the player. */
  follow(): void {
    const { status, isHandedBack } = this.owner;
    const isWanted = status.state === 'in-game' && !isHandedBack && !status.isTwitchClosed;
    this.watching?.setPlaying(isWanted && this.isPlaying);

    this.owner.tellStatus();
    if (isWanted === this.isPlayerWanted) return;

    this.isPlayerWanted = isWanted;
    if (!isWanted) this.isPlaying = false;
    // A replaced connection closing late leaves the slot's player to the newer one.
    if (!this.owner.isReplaced) this.tellWanted(isWanted);
  }

  /** The socket is gone: nothing more to tell the game. */
  stop(): void {
    this.watching?.stop();
    this.owner.status.isWatchingTwitch = false;
  }
}
