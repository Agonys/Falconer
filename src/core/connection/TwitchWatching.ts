/** The game's channel, as its `twitch-state` says. */
export const TWITCH_CHANNEL = 'hunteratv';

/** As the game's page: `twitch-watching { on: true }` once a minute while its player plays. */
export const TWITCH_WATCHING_INTERVAL_MS = 60_000;

/**
 * When to say `twitch-watching`, as the game's own Twitch window does: `on: true` as soon as
 * the player plays and again every minute while it does, `on: false` once it stops. Only what
 * a real player reports: `setPlaying` follows Twitch's own state.
 */
export class TwitchWatching {
  private isPlaying = false;
  private timer: ReturnType<typeof setInterval> | undefined;
  private readonly send: (on: boolean) => void;
  private readonly intervalMs: number;

  constructor(send: (on: boolean) => void, intervalMs = TWITCH_WATCHING_INTERVAL_MS) {
    this.send = send;
    this.intervalMs = intervalMs;
  }

  get playing(): boolean {
    return this.isPlaying;
  }

  setPlaying(isPlaying: boolean): void {
    if (isPlaying === this.isPlaying) return;

    this.isPlaying = isPlaying;
    clearInterval(this.timer);
    this.timer = undefined;
    this.send(isPlaying);
    if (isPlaying) this.timer = setInterval(() => this.send(true), this.intervalMs);
  }

  /** The socket is gone: nothing more to say, nothing to send. */
  stop(): void {
    this.isPlaying = false;
    clearInterval(this.timer);
    this.timer = undefined;
  }
}
