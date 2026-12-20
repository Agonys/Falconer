/** Each resize handle's cursor, by the side or corner it moves. */
const RESIZE_CURSORS = {
  e: 'ew-resize',
  w: 'ew-resize',
  s: 'ns-resize',
  se: 'nwse-resize',
  sw: 'nesw-resize',
};

/** The cursor of the resize handle this is; null for anything else. */
export function resizeCursorOf(target: Element): string | null {
  const side = Object.entries(RESIZE_CURSORS).find(([name]) =>
    target.classList.contains(`ui-resizable-${name}`),
  );

  return side?.[1] ?? null;
}

/** While a window is held, the whole page keeps its cursor, wherever the pointer strays. */
export function holdCursor(cursor: string): void {
  document.documentElement.style.setProperty('--held-cursor', cursor);
  document.documentElement.classList.add('is-holding-window');
}

export function releaseCursor(): void {
  document.documentElement.classList.remove('is-holding-window');
}
