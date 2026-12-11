/** No frame for this long: the view is hidden or covered. */
const PAUSE_MS = 500;
/** After a pause, the game works off what came in meanwhile for about this long. */
const CATCH_UP_MS = 1000;

export interface FrameTimes {
  now: number;
  lastFrameAt: number;
  /** The first frame after the last pause. */
  resumedAt: number;
}

export function isPause(now: number, lastFrameAt: number): boolean {
  return now - lastFrameAt > PAUSE_MS;
}

/** No frames now, or only just again. See docs/page-tweaks.md, "Floating texts". */
export function isCatchingUp({ now, lastFrameAt, resumedAt }: FrameTimes): boolean {
  return isPause(now, lastFrameAt) || now - resumedAt < CATCH_UP_MS;
}
