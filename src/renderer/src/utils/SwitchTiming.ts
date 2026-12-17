import { Logger } from '@renderer/utils/Logger';

/** A switch still unfinished after this long is logged as it stands. */
const GIVE_UP_MS = 5000;

interface Switch {
  label: string;
  startedAt: number;
  /** Milliseconds from the start to each stage. */
  stages: Record<string, number>;
  pending: Array<Promise<void>>;
}

/**
 * How long a slot switch takes, as a `debug` line: the window's own render (two frames after
 * the click), and each message to main it sends for it (`game-views:place`, `game-views:focus`),
 * answered. Main logs its own side: what moving the views took and when the page drew.
 */
export class SwitchTiming {
  private current: Switch | null = null;

  /** A switch starts: a tile, F1–F4, Ctrl+1–4, a click in a pane. */
  start(label: string): void {
    // Tests run without frames.
    if (typeof requestAnimationFrame === 'undefined') return;

    // Found in a performance trace (Settings → Dev mode) by this name.
    performance.mark(`switch ${label}`);
    const started: Switch = { label, startedAt: performance.now(), stages: {}, pending: [] };
    this.current = started;
    started.pending.push(this.afterPaint(started));
    // Effects run before the next frame: what they send is tracked by then.
    requestAnimationFrame(() => void this.finish(started));
  }

  /** A message sent for the switch in progress, if any; its answer is a stage. */
  track(stage: string, answer: Promise<unknown>): void {
    const tracked = this.current;
    if (!tracked) return;

    this.mark(tracked, `${stage} sent`);
    tracked.pending.push(
      answer.then(
        () => this.mark(tracked, `${stage} answered`),
        () => this.mark(tracked, `${stage} failed`),
      ),
    );
  }

  private afterPaint(tracked: Switch): Promise<void> {
    return new Promise((resolve) => {
      // The first frame runs the render; the second starts once it was painted.
      requestAnimationFrame(() => {
        this.mark(tracked, 'window rendered');
        requestAnimationFrame(() => {
          this.mark(tracked, 'window painted');
          resolve();
        });
      });
    });
  }

  /** Messages sent after the first frame are something else's (a resize): not tracked. */
  private async finish(tracked: Switch): Promise<void> {
    if (this.current === tracked) this.current = null;
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, GIVE_UP_MS));
    await Promise.race([Promise.all(tracked.pending), timeout]);

    const totalMs = Math.round(performance.now() - tracked.startedAt);
    Logger.debug(`switch ${tracked.label} took ${totalMs} ms`, tracked.stages);
  }

  private mark(tracked: Switch, stage: string): void {
    tracked.stages[stage] = Math.round(performance.now() - tracked.startedAt);
  }
}

export const switchTiming = new SwitchTiming();
