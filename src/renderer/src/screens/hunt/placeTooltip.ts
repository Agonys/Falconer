/** Between the tooltip and what it belongs to, and the edges it stays within. */
const GAP_PX = 6;

interface Box {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

/**
 * Where a tooltip goes: under its anchor, above it when it doesn't fit under, and always within
 * the pane, since a neighbouring pane's game page is drawn over the window.
 */
export function placeTooltip(
  anchor: Box,
  size: { width: number; height: number },
  bounds: Box,
): { top: number; left: number } {
  const under = anchor.bottom + GAP_PX;
  const fitsUnder = under + size.height <= bounds.bottom;
  const top = fitsUnder ? under : Math.max(bounds.top, anchor.top - GAP_PX - size.height);
  const centred = (anchor.left + anchor.right - size.width) / 2;
  const left = Math.max(bounds.left, Math.min(centred, bounds.right - size.width));

  return { top, left };
}
