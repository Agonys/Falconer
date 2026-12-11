/** A rectangle in the window, in CSS pixels from its top left corner. */
export interface ViewBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * One slot's game view, as the window wants it. `bounds: null` keeps the page loaded but hidden
 * (an Insight view in front of it, Alt held, Settings open). A slot that isn't listed has no view.
 */
export interface GameViewPlacement {
  slotId: string;
  bounds: ViewBounds | null;
}

/** A key pressed while a game page has the keyboard, which the window still acts on. */
export interface GameViewKey {
  key: string;
  isDown: boolean;
}
