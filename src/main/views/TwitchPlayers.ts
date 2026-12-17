import { join } from 'node:path';
import { TWITCH_CHANNEL } from '@core/connection/TwitchWatching';
import { Logger } from '@main/logging/Logger';
import { namePage } from '@main/logging/pageNames';
import { TWITCH_PLAYING_CHANNEL, TWITCH_RESUME_CHANNEL } from '@shared/ipc/twitchPlayerChannels';
import { GAME_SITE_ORIGIN, TWITCH_PLAYER_ORIGIN } from '@shared/twitch/twitchOrigins';
import type { TwitchPlayerState } from '@shared/views/TwitchPlayerState';
import { BrowserWindow, shell, type WebFrameMain } from 'electron';
import { LOWEST_TWITCH_QUALITY } from './lowestTwitchQuality';
import { RestartBudget } from './restartCrashedPage';
import { PAGE_SIZE, spotOf, twitchPlayersPageHtml } from './twitchPlayersPage';

/** The game's own embed, as its Twitch window loads it: muted, playing at once. */
const PLAYER_URL = `${TWITCH_PLAYER_ORIGIN}/?channel=${TWITCH_CHANNEL}&parent=${new URL(GAME_SITE_ORIGIN).hostname}&autoplay=true&muted=true`;
/** Frames drawn per second: nobody sees them. */
const FRAME_RATE = 1;
/** Paused players are nudged, and silent ones looked at, this often. */
const CHECK_EVERY_MS = 2_000;
/** A frame reports every second: silent this long, it doesn't play any more… */
const SILENT_MS = 5_000;
/** …and this long, it's loaded again (a crashed or failed frame). */
const RELOAD_AFTER_MS = 20_000;

/** A report a second: Twitch's player is looked for this long before the quality is let be. */
const MAX_QUALITY_TRIES = 60;

export interface TwitchPlayersEvents {
  /** The slot's player plays or stops: its character's `twitch-watching` follows. */
  onPlaying(slotId: string, isPlaying: boolean): void;
  onState(state: TwitchPlayerState): void;
}

interface Player {
  isPlaying: boolean;
  /** When its frame last reported, or when it was (re)added. */
  lastReport: number;
  /** Its frame, once it has reported. */
  frame: WebFrameMain | null;
  /** Its stream's lowest quality: not yet, being set, or done (or given up on). */
  quality: 'unknown' | 'setting' | 'done';
  /** Tries since its frame came or its stream stopped, while Twitch's player wasn't found. */
  qualityTries: number;
  readonly reloads: RestartBudget;
  /** It went silent too often lately: left as it is until the budget allows again. */
  isGivenUp: boolean;
}

interface PlayersPage {
  window: BrowserWindow;
  /** Once the page has loaded: `addPlayer` and `removePlayer` exist. */
  ready: Promise<void>;
}

/**
 * Minimal mode's Twitch players, one per slot whose character is in the game in minimal mode,
 * as the game page has one per character (src/features/twitchPlayer/README.md). All of them are
 * frames of one hidden page rendered off screen (`offscreen`), so they share one Twitch page
 * process. That page is on the game's site, as Twitch's embed requires (`parent`): it is made
 * here and loaded as if from there (`baseURLForDataURL`), with nothing fetched from the site.
 * Each player goes to the stream's lowest quality once it plays. With no player left, the page
 * and its processes are gone.
 */
export class TwitchPlayers {
  private readonly players = new Map<string, Player>();
  private page: PlayersPage | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private readonly events: TwitchPlayersEvents;

  constructor(events: TwitchPlayersEvents) {
    this.events = events;
  }

  get states(): TwitchPlayerState[] {
    return [...this.players.keys()].map((slotId) => this.stateOf(slotId));
  }

  setOpen(slotId: string, isOpen: boolean): void {
    const player = this.players.get(slotId);
    if (isOpen === (player !== undefined)) return;

    if (isOpen) {
      if (!spotOf(slotId)) return;

      this.players.set(slotId, {
        isPlaying: false,
        lastReport: Date.now(),
        frame: null,
        quality: 'unknown',
        qualityTries: 0,
        reloads: new RestartBudget(),
        isGivenUp: false,
      });
      this.addFrame(slotId);
      Logger.info(`Twitch player ${slotId}: opened (minimal mode, off screen)`);
    } else if (player) {
      this.players.delete(slotId);
      Logger.info(`Twitch player ${slotId}: closed`);
      if (this.players.size === 0) this.closePage();
      else this.runInPage(`removePlayer(${JSON.stringify(slotId)})`);
      if (player.isPlaying) this.events.onPlaying(slotId, false);
    }
    this.events.onState(this.stateOf(slotId));
  }

  closeAll(): void {
    for (const slotId of [...this.players.keys()]) this.setOpen(slotId, false);
  }

  private addFrame(slotId: string): void {
    const spot = spotOf(slotId);
    if (spot) this.runInPage(`addPlayer(${JSON.stringify(slotId)}, ${spot.x}, ${spot.y})`);
  }

  /** In the players page, opened first if needed. */
  private runInPage(script: string): void {
    const page = this.page ?? this.openPage();
    page.ready
      .then(() => {
        if (this.page === page && !page.window.isDestroyed())
          return page.window.webContents.executeJavaScript(script);
      })
      .catch((error: unknown) => Logger.warn('Twitch players page: not changed', error));
  }

  private openPage(): PlayersPage {
    const window = new BrowserWindow({
      ...PAGE_SIZE,
      show: false,
      skipTaskbar: true,
      focusable: false,
      backgroundColor: '#000000',
      webPreferences: {
        offscreen: true,
        partition: 'persist:twitch',
        preload: join(__dirname, '../preload/twitchPlayer.js'),
        // The preload watches each player's frame; the page itself has nothing to run.
        nodeIntegrationInSubFrames: true,
        sandbox: true,
        contextIsolation: true,
        backgroundThrottling: false,
        spellcheck: false,
      },
    });
    const { webContents } = window;
    namePage(webContents, 'Twitch players');
    webContents.setFrameRate(FRAME_RATE);
    webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/.test(url)) void shell.openExternal(url);

      return { action: 'deny' };
    });
    webContents.ipc.on(TWITCH_PLAYING_CHANNEL, (event, isPlaying: unknown) => {
      const frame = event.senderFrame;
      if (!frame || typeof isPlaying !== 'boolean') return;
      if (frame.parent !== webContents.mainFrame || frame.origin !== TWITCH_PLAYER_ORIGIN) return;

      this.report(frame.name, frame, isPlaying);
    });
    const html = twitchPlayersPageHtml(PLAYER_URL);
    const ready = webContents
      .loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`, {
        baseURLForDataURL: `${GAME_SITE_ORIGIN}/`,
      })
      .then(() => undefined);
    ready.catch(() => undefined);
    this.page = { window, ready };
    this.timer = setInterval(() => this.check(), CHECK_EVERY_MS);
    Logger.info('Twitch players page: opened');

    return this.page;
  }

  private closePage(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const page = this.page;
    this.page = null;
    if (!page) return;

    Logger.info('Twitch players page: closed');
    if (!page.window.isDestroyed()) page.window.destroy();
  }

  private report(slotId: string, frame: WebFrameMain, isPlaying: boolean): void {
    const player = this.players.get(slotId);
    if (!player) return;

    player.lastReport = Date.now();
    if (player.frame !== frame) {
      player.quality = 'unknown';
      player.qualityTries = 0;
    }
    player.frame = frame;
    this.setPlaying(slotId, player, isPlaying);
    if (player.quality === 'unknown') this.lowerQuality(slotId, player);
  }

  private setPlaying(slotId: string, player: Player, isPlaying: boolean): void {
    if (isPlaying === player.isPlaying) return;

    player.isPlaying = isPlaying;
    Logger.info(`Twitch player ${slotId}: ${isPlaying ? 'plays' : 'stopped playing'}`);
    this.events.onPlaying(slotId, isPlaying);
    this.events.onState(this.stateOf(slotId));
    // A new stream (offline, then live) may come back at Twitch's own choice.
    if (!isPlaying) {
      player.quality = 'unknown';
      player.qualityTries = 0;
    }
  }

  /**
   * The stream's lowest quality, tried on every report until the player knows its qualities:
   * set before it starts playing, the switch doesn't interrupt it (set just after, it stalled
   * for a second).
   */
  private lowerQuality(slotId: string, player: Player): void {
    const { frame } = player;
    if (!frame || frame.isDestroyed()) return;

    player.quality = 'setting';
    player.qualityTries += 1;
    frame
      .executeJavaScript(LOWEST_TWITCH_QUALITY)
      .then((quality: unknown) => {
        if (player.frame !== frame || player.quality !== 'setting') return;

        if (typeof quality === 'string') {
          player.quality = 'done';
          Logger.info(`Twitch player ${slotId}: quality ${quality}`);
        } else if (player.qualityTries >= MAX_QUALITY_TRIES) {
          player.quality = 'done';
          Logger.warn(`Twitch player ${slotId}: quality left as it is (Twitch's player not found)`);
        } else {
          player.quality = 'unknown';
        }
      })
      .catch((error: unknown) => {
        if (player.frame === frame) player.quality = 'done';
        Logger.warn(`Twitch player ${slotId}: quality not changed`, error);
      });
  }

  /**
   * Every few seconds: a paused player is played again (a stall, an ad), as the game does; one
   * whose frame went silent stops counting as playing, then is loaded again. The page itself
   * gone (its process crashed) is made anew with every player.
   */
  private check(): void {
    const page = this.page;
    if (!page) return;

    if (page.window.isDestroyed() || page.window.webContents.isCrashed()) {
      Logger.warn('Twitch players page: gone, opened again');
      this.closePage();
      for (const [slotId, player] of this.players) {
        player.lastReport = Date.now();
        player.frame = null;
        this.addFrame(slotId);
      }
      return;
    }

    const now = Date.now();
    for (const [slotId, player] of this.players) {
      const silence = now - player.lastReport;
      if (silence >= SILENT_MS) this.setPlaying(slotId, player, false);
      if (silence >= RELOAD_AFTER_MS) {
        player.lastReport = now;
        player.frame = null;
        if (player.reloads.take(now)) {
          player.isGivenUp = false;
          Logger.warn(`Twitch player ${slotId}: silent for ${silence / 1000} s, loaded again`);
          this.addFrame(slotId);
        } else if (!player.isGivenUp) {
          player.isGivenUp = true;
          Logger.error(`Twitch player ${slotId}: silent again and again, not loaded again for now`);
        }
        continue;
      }
      const { frame } = player;
      if (!player.isPlaying && frame && !frame.isDestroyed()) frame.send(TWITCH_RESUME_CHANNEL);
    }
  }

  private stateOf(slotId: string): TwitchPlayerState {
    const player = this.players.get(slotId);

    return { slotId, isOpen: player !== undefined, isPlaying: player?.isPlaying ?? false };
  }
}
