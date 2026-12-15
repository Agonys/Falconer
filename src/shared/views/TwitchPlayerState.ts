import type { ViewBounds } from './GameViewPlacement';

/** A slot's Twitch player in minimal mode (`TwitchPlayers`), for its pane's corner. */
export interface TwitchPlayerState {
  slotId: string;
  /** Open while the slot's character is in the game in minimal mode. */
  isOpen: boolean;
  /** The stream plays: the stamina bonus counts for that character. */
  isPlaying: boolean;
}

/** Where a slot's player goes: its spot in the pane, or null (minimized, or the pane is off screen). */
export interface TwitchPlayerPlacement {
  slotId: string;
  bounds: ViewBounds | null;
}
