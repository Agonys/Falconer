import type { RememberedWindow, WindowSpot } from '@features/windowPositions/shared';

/**
 * The game page's messages to main, sent by its preload: a window it moved, the character's
 * portrait, and a click on an in-app notification card. Main checks the sender and what's sent; everything else goes into the page from main
 * (`runPageTweaks`).
 */
export const SAVE_WINDOW_SPOT_CHANNEL = 'game-page:save-window-spot';
/** The portrait the game drew in its header, a PNG data URL (`isPortrait`), for the top bar. */
export const PORTRAIT_CHANNEL = 'game-page:portrait';

/** The id of an in-app notification card clicked away in the page. */
export const DISMISS_NOTICE_CHANNEL = 'game-page:dismiss-notice';

export interface WindowSpotSave {
  name: RememberedWindow;
  spot: WindowSpot;
}

/** What the game view's preload puts on `window.falconerGame`, on the site only. */
export interface FalconerGameApi {
  saveWindowSpot(save: WindowSpotSave): void;
  showPortrait(portrait: string): void;
  dismissNotice(id: number): void;
}
