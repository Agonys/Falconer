/** A press that moves less than this is a click, not a drag. */
const DRAG_START_PX = 3;

export function isDragMove(movedX: number, movedY: number): boolean {
  return Math.hypot(movedX, movedY) >= DRAG_START_PX;
}
