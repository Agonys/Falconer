const COUNTER_UPDATE_MS = 1000;

/**
 * The window's animation frames per second, counted only while someone watches: one loop for all
 * of them, none otherwise.
 */
export class FrameRateMeter {
  /** null until a whole interval was counted. */
  framesPerSecond = $state<number | null>(null);

  private watchers = 0;
  private request = 0;
  private frames = 0;
  private countingSince: number | null = null;

  /** Returns how to stop watching. */
  watch(): () => void {
    this.watchers += 1;
    if (this.watchers === 1) this.start();

    return () => {
      this.watchers -= 1;
      if (this.watchers === 0) this.stop();
    };
  }

  private start(): void {
    document.addEventListener('visibilitychange', this.restartCount);
    this.restartCount();
    this.request = requestAnimationFrame(this.countFrame);
  }

  private stop(): void {
    document.removeEventListener('visibilitychange', this.restartCount);
    cancelAnimationFrame(this.request);
    this.framesPerSecond = null;
  }

  /** A hidden window gets no frames: that time isn't counted. */
  private readonly restartCount = (): void => {
    this.countingSince = null;
  };

  private readonly countFrame = (time: number): void => {
    this.request = requestAnimationFrame(this.countFrame);
    if (this.countingSince === null) {
      this.countingSince = time;
      this.frames = 0;
      return;
    }

    this.frames += 1;
    const elapsedMs = time - this.countingSince;
    if (elapsedMs < COUNTER_UPDATE_MS) return;

    this.framesPerSecond = Math.round((this.frames * 1000) / elapsedMs);
    this.countingSince = time;
    this.frames = 0;
  };
}

export const frameRateMeter = new FrameRateMeter();
