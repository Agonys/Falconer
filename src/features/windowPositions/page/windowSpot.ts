import type { WindowSpot } from '@features/windowPositions/shared';
import { getMapRect } from '@page/dom/getMapRect';
import { setStyle } from '@page/dom/setStyle';
import { placeAxis, readAxis } from './windowSpotAxis';

/** Where the window is, from the map's nearer edges. */
export function readSpot(element: HTMLElement): WindowSpot {
  const rect = element.getBoundingClientRect();
  const map = getMapRect();

  return {
    x: readAxis({ start: rect.left, end: rect.right }, { start: map.left, end: map.right }),
    y: readAxis({ start: rect.top, end: rect.bottom }, { start: map.top, end: map.bottom }),
  };
}

/** Puts the window at its spot, with the same styles the game's own dragging writes. */
export function placeWindow(element: HTMLElement, spot: WindowSpot): void {
  setStyle(element, 'transform', 'none');
  setStyle(element, 'right', '');
  setStyle(element, 'bottom', '');

  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const scale = element.offsetWidth ? rect.width / element.offsetWidth : 1;
  // Measured, so it is right whatever box the window is placed in.
  const originLeft = rect.left - (Number.parseFloat(style.left) || 0) * scale;
  const originTop = rect.top - (Number.parseFloat(style.top) || 0) * scale;
  const map = getMapRect();
  const left = placeAxis(spot.x, rect.width, { start: map.left, end: map.right }, innerWidth);
  const top = placeAxis(spot.y, rect.height, { start: map.top, end: map.bottom }, innerHeight);

  setStyle(element, 'left', `${Math.round((left - originLeft) / scale)}px`);
  setStyle(element, 'top', `${Math.round((top - originTop) / scale)}px`);
}
