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
  /**
   * The page's zoom factor: 1 in one pane, 0.5 in two or four, so the page lays out as on a
   * screen twice the pane's size and the whole game fits, as in Multiview.
   */
  zoom: number;
}

/** A key pressed while a game page has the keyboard, which the window still acts on. */
export interface GameViewKey {
  key: string;
  isDown: boolean;
}
