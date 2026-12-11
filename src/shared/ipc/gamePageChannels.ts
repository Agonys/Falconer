import type { RememberedWindow, WindowSpot } from '@shared/windowSpots/WindowSpot';

/**
 * The game page's only message to main, sent by its preload: a window it moved. Main checks the
 * sender and the spot; everything else goes into the page from main (`runPageTweaks`).
 */
export const SAVE_WINDOW_SPOT_CHANNEL = 'game-page:save-window-spot';

export interface WindowSpotSave {
  name: RememberedWindow;
  spot: WindowSpot;
}

/** What the game view's preload puts on `window.falconerGame`, on the site only. */
export interface FalconerGameApi {
  saveWindowSpot(save: WindowSpotSave): void;
}
