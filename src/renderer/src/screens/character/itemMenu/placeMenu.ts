/** At the pointer, moved only as far as it takes to stay within the pane. */
export function placeMenu(
  point: { x: number; y: number },
  size: { width: number; height: number },
  bounds: { top: number; left: number; right: number; bottom: number },
): { top: number; left: number } {
  return {
    top: Math.max(bounds.top, Math.min(point.y, bounds.bottom - size.height)),
    left: Math.max(bounds.left, Math.min(point.x, bounds.right - size.width)),
  };
}
