/** The map's canvas: below the game's top bar, filling the rest of the page. */
const MAP_SELECTOR = '.viewport-host canvas';

/** The map's rectangle, or the whole page when there is no map. */
export function getMapRect(): DOMRect {
  const map = document.querySelector(MAP_SELECTOR);

  return map?.getBoundingClientRect() ?? new DOMRect(0, 0, innerWidth, innerHeight);
}
