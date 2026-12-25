import { Logger } from '@main/logging/Logger';
import type { WebContents } from 'electron';

/** Long enough for Chromium to let go of the dead process, short enough not to be noticed. */
export const RESTART_DELAY_MS = 2_000;
/** A page that keeps crashing is left alone: at most this many restarts… */
export const MAX_RESTARTS = 3;
/** …within this long. */
export const RESTART_WINDOW_MS = 10 * 60_000;

/** Whether a crash may restart the page: not when it crashed too often lately. */
export class RestartBudget {
  private readonly restarts: number[] = [];

  constructor(
    private readonly maxRestarts = MAX_RESTARTS,
    private readonly windowMs = RESTART_WINDOW_MS,
  ) {}

  take(now: number): boolean {
    while (this.restarts.length > 0 && now - this.restarts[0] >= this.windowMs)
      this.restarts.shift();
    if (this.restarts.length >= this.maxRestarts) return false;

    this.restarts.push(now);
    return true;
  }
}

/** What the page's owner hears of a crash. */
export interface RestartEvents {
  /** The page's process is gone. */
  onGone?(): void;
  /** Loaded again after a crash. */
  onBack?(): void;
  /** Left dead: it crashed too often, or couldn't load again. */
  onGiveUp?(): void;
}

/**
 * A page whose process died (a crash, out of memory, killed) loads again with `load`: Chromium
 * otherwise leaves it blank for good. A game page goes back to the site's character list, where the
 * player enters again. A page crashing over and over is left as it is. Logging the crash itself is
 * `logPageFailures`'s.
 */
export function restartCrashedPage(
  page: WebContents,
  name: string,
  load: () => Promise<unknown>,
  events: RestartEvents = {},
): void {
  const budget = new RestartBudget();

  page.on('render-process-gone', (_event, { reason }) => {
    if (reason === 'clean-exit') return;
    // A signal quit takes the pages down with it.
    if (Logger.isEndingFromOutside) return;

    events.onGone?.();
    if (!budget.take(Date.now())) {
      Logger.error(
        `${name}: crashed ${MAX_RESTARTS + 1} times in ${RESTART_WINDOW_MS / 60_000} minutes, not restarted`,
      );
      events.onGiveUp?.();
      return;
    }

    Logger.warn(`${name}: restarting in ${RESTART_DELAY_MS / 1000} s`);
    setTimeout(() => {
      // The signal can come after the page's death: a logout tells every process at once.
      if (page.isDestroyed() || Logger.isEndingFromOutside) return;

      load().then(
        () => events.onBack?.(),
        // The failure itself shows in did-fail-load (logPageFailures).
        () => events.onGiveUp?.(),
      );
    }, RESTART_DELAY_MS);
  });
}
