import { BaseController } from '@page/BaseController';
import type { PageLog } from '@page/log';
import { TWITCH_PLAYER_ORIGIN } from '@shared/twitch/twitchOrigins';

const WINDOW_SELECTOR = 'section.twitch-window';
// The game writes it without a slash: `https://player.twitch.tv?channel=…`.
const PLAYER_FRAMES = `${WINDOW_SELECTOR} iframe[src^="${TWITCH_PLAYER_ORIGIN}"]`;
/** minimizeWindows' class: the window is clipped away, with its square in the city actions. */
const MINIMIZED_CLASS = 'falconer-minimized';
/** The game shows the video in this; hidden while there's none. */
const VIDEO_SELECTOR = '.twitch-tv';
/** Twitch's embed protocol: state from the frame, commands to it (player.twitch.tv/js/embed/v1.js). */
const EMBED_NAMESPACE = 'twitch-embed-player-proxy';
const STATE_EVENT = 'UPDATE_STATE';
const PLAY_COMMAND = 3;
const IDLE_PLAYBACK = 'Idle';
/** The game retries every second while its player shows; minimized, this does instead. */
const RESUME_EVERY_MS = 2000;

/**
 * The game's Twitch player keeps playing while its window is minimized (minimizeWindows): its
 * frame never sees itself out of view (`preload/keepTwitchPlaying.ts`), and a pause while
 * minimized (a stall, an ad) is resumed here, which the game does only while it shows.
 *
 * The game's own player and its own messages: nothing is sent to the game from here. See
 * docs/page-tweaks.md, "Twitch".
 */
export class TwitchKeepPlayingController extends BaseController {
  readonly name = 'twitchKeepPlaying';

  /** What the player last said: `Playing`, `Buffering`, `Idle` (paused or stopped)… */
  private playback: string | null = null;
  private isResuming = false;

  constructor(private readonly log: PageLog) {
    super();
  }

  init(): void {
    window.addEventListener('message', (event) => {
      if (event.origin !== TWITCH_PLAYER_ORIGIN) return;

      const data = event.data as {
        namespace?: unknown;
        eventName?: unknown;
        params?: { playback?: unknown };
      } | null;
      if (data?.namespace === EMBED_NAMESPACE && data.eventName === STATE_EVENT) {
        const playback = data.params?.playback;
        if (typeof playback === 'string') this.playback = playback;
      }
    });
    setInterval(() => this.resumeOutOfSight(), RESUME_EVERY_MS);
  }

  /**
   * The game retries `play()` after any pause (a stall, an ad) only while its player isn't
   * covered, which a minimized one always is: out of sight, a short pause would last.
   * The same command the game's player API sends; the game reports watching itself once Twitch
   * plays again.
   */
  private resumeOutOfSight(): void {
    const twitchWindow = document.querySelector<HTMLElement>(WINDOW_SELECTOR);
    const frame = twitchWindow?.querySelector<HTMLIFrameElement>(PLAYER_FRAMES);
    const isOutOfSight = twitchWindow?.classList.contains(MINIMIZED_CLASS);
    const hasVideo = twitchWindow?.querySelector<HTMLElement>(VIDEO_SELECTOR)?.hidden === false;
    const shouldResume =
      !twitchWindow?.hidden &&
      isOutOfSight === true &&
      hasVideo &&
      frame !== null &&
      frame !== undefined &&
      this.playback === IDLE_PLAYBACK;

    if (!shouldResume) {
      this.isResuming = false;
      return;
    }
    if (!this.isResuming) this.log.info('twitch: paused out of sight, resuming');
    this.isResuming = true;
    frame.contentWindow?.postMessage(
      { namespace: EMBED_NAMESPACE, eventName: PLAY_COMMAND, params: null },
      TWITCH_PLAYER_ORIGIN,
    );
  }
}
