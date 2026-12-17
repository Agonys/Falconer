import type { EdgeOffset } from '@features/windowPositions/shared';

export interface Span {
  start: number;
  end: number;
}

/** The nearer edge of the map, and how far the window is from it. */
export function readAxis(box: Span, map: Span): EdgeOffset {
  const fromStart = box.start - map.start;
  const fromEnd = map.end - box.end;

  return fromStart <= fromEnd
    ? { edge: 'start', offsetPx: Math.round(fromStart) }
    : { edge: 'end', offsetPx: Math.round(fromEnd) };
}

/** Where the window's start edge goes, kept on the page. */
export function placeAxis(spot: EdgeOffset, sizePx: number, map: Span, pageSizePx: number): number {
  const freeSpacePx = Math.max(0, pageSizePx - sizePx);
  const start =
    spot.edge === 'start' ? map.start + spot.offsetPx : map.end - spot.offsetPx - sizePx;

  return Math.min(freeSpacePx, Math.max(0, start));
}
