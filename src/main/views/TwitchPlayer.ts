import { join } from 'node:path';
import { TWITCH_CHANNEL } from '@core/connection/TwitchWatching';
import { Logger } from '@main/logging/Logger';
import { namePage } from '@main/logging/pageNames';
import { TWITCH_PLAYING_CHANNEL, TWITCH_RESUME_CHANNEL } from '@shared/ipc/twitchPlayerChannels';
import { GAME_SITE_ORIGIN, TWITCH_PLAYER_ORIGIN } from '@shared/twitch/twitchOrigins';
import type { ViewBounds } from '@shared/views/GameViewPlacement';
import { type BrowserWindow, shell, WebContentsView } from 'electron';
import { restartCrashedPage } from './restartCrashedPage';

/** The game's own embed, as its Twitch window loads it: muted, playing at once. */
const PLAYER_URL = `${TWITCH_PLAYER_ORIGIN}/?channel=${TWITCH_CHANNEL}&parent=${new URL(GAME_SITE_ORIGIN).hostname}&autoplay=true&muted=true`;
/** Its size out of sight until it has a spot: about the game's own window. */
const AWAY_SIZE = { width: 320, height: 180 };
/** Out of the window to the right: still playing, at its size. */
const AWAY = 10_000;
/** Out of sight, a pause (a stall, an ad) is resumed this often, as the game does. */
const RESUME_EVERY_MS = 2_000;

/**
 * One slot's Twitch player in minimal mode: the game's channel, muted, in a small native view
 * over a spot in the slot's own pane (the window marks it, `twitchPlayerAreas`). Without a spot
 * (minimized, or the pane off screen) it moves out of the window at the same size and keeps
 * playing, as the game's minimized window does. Whether it plays is read from its video
 * (`preload/twitchPlayer.ts`).
 */
export class TwitchPlayer {
  private readonly view: WebContentsView;
  private isPlaying = false;
  private isAway = true;
  private size = AWAY_SIZE;
  private readonly resumeTimer: ReturnType<typeof setInterval>;
  private readonly window: BrowserWindow;

  constructor(
    window: BrowserWindow,
    readonly slotId: string,
    onPlaying: (isPlaying: boolean) => void,
  ) {
    this.window = window;
    const name = `Twitch player ${slotId}`;
    this.view = new WebContentsView({
      webPreferences: {
        partition: 'persist:twitch',
        preload: join(__dirname, '../preload/twitchPlayer.js'),
        sandbox: true,
        contextIsolation: true,
        backgroundThrottling: false,
        spellcheck: false,
      },
    });
    const { webContents } = this.view;
    namePage(webContents, name);
    this.view.setBackgroundColor('#000000');
    webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/.test(url)) void shell.openExternal(url);

      return { action: 'deny' };
    });
    webContents.ipc.on(TWITCH_PLAYING_CHANNEL, (event, isPlaying: unknown) => {
      if (event.senderFrame !== webContents.mainFrame || typeof isPlaying !== 'boolean') return;
      if (isPlaying === this.isPlaying) return;

      this.isPlaying = isPlaying;
      Logger.info(`${name}: ${isPlaying ? 'plays' : 'stopped playing'}`);
      onPlaying(isPlaying);
    });
    restartCrashedPage(webContents, name, PLAYER_URL);
    this.place(null);
    window.contentView.addChildView(this.view);
    webContents.loadURL(PLAYER_URL).catch(() => undefined);
    this.resumeTimer = setInterval(() => {
      if (this.isAway && !this.isPlaying && !webContents.isDestroyed())
        webContents.send(TWITCH_RESUME_CHANNEL);
    }, RESUME_EVERY_MS);
    Logger.info(`${name}: opened (minimal mode)`);
  }

  get playing(): boolean {
    return this.isPlaying;
  }

  /** Over its spot in the pane, or out of the window without one. */
  place(bounds: ViewBounds | null): void {
    if (this.window.isDestroyed()) return;

    this.isAway = bounds === null;
    if (bounds) {
      this.size = { width: bounds.width, height: bounds.height };
      this.view.setBounds(bounds);
      return;
    }
    const { width } = this.window.getContentBounds();
    this.view.setBounds({ x: width + AWAY, y: 0, ...this.size });
  }

  /** Back above the game views, after one was brought to the front. */
  raise(): void {
    if (!this.window.isDestroyed()) this.window.contentView.addChildView(this.view);
  }

  close(): void {
    clearInterval(this.resumeTimer);
    Logger.info(`Twitch player ${this.slotId}: closed`);
    if (!this.window.isDestroyed()) this.window.contentView.removeChildView(this.view);
    this.view.webContents.close();
  }
}
