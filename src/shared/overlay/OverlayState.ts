import type { ViewBounds } from '@shared/views/GameViewPlacement';

/** A pane under the Alt covers, in the overlay's own coordinates. */
export interface OverlayPane {
  slotId: string;
  /** The character's name, or the account's while no character is in game. */
  name: string;
  bounds: ViewBounds;
}

/**
 * What the overlay view shows above the game views. The window decides it; main places the
 * overlay (the whole window for a modal, the panes' area for the Alt covers) and passes it on.
 */
export type OverlayState =
  | { kind: 'none' }
  | { kind: 'settings' }
  /** "What's new", after an update. */
  | { kind: 'changelog' }
  /**
   * "Close the app?": main shows it when the window is about to close. `isRestart`: Settings'
   * "Restart now" closed it, and the app opens again.
   */
  | { kind: 'exit'; isRestart?: boolean }
  /** `area`: the panes' area in the window; `panes` are relative to it. */
  | { kind: 'arrange'; area: ViewBounds; panes: OverlayPane[] };

/** The answer to "Close the app?". */
export interface ExitAnswer {
  shouldClose: boolean;
  /** Ticked "Don't ask again": closes at once from now on. */
  dontAskAgain: boolean;
}

export interface PaneSwap {
  firstSlotId: string;
  secondSlotId: string;
}
