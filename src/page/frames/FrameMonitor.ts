import { isCatchingUp, isPause } from './isCatchingUp';

/** Whether the page draws: a hidden or covered view gets no animation frames. */
export class FrameMonitor {
  private isStarted = false;
  private lastFrameAt = 0;
  private resumedAt = Number.NEGATIVE_INFINITY;

  start(): void {
    if (this.isStarted) return;

    this.isStarted = true;
    this.lastFrameAt = performance.now();
    requestAnimationFrame((now) => this.onFrame(now));
  }

  /** No frames now, or only just again: the game is working off a backlog. */
  isCatchingUp(): boolean {
    const { lastFrameAt, resumedAt } = this;

    return isCatchingUp({ now: performance.now(), lastFrameAt, resumedAt });
  }

  private onFrame(now: number): void {
    if (isPause(now, this.lastFrameAt)) this.resumedAt = now;
    this.lastFrameAt = now;
    requestAnimationFrame((next) => this.onFrame(next));
  }
}

export const frameMonitor = new FrameMonitor();
