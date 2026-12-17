/** A slot's Twitch player in minimal mode (`TwitchPlayers`), for its character's screens. */
export interface TwitchPlayerState {
  slotId: string;
  /** Open while the slot's character is in the game in minimal mode. */
  isOpen: boolean;
  /** The stream plays: the stamina bonus counts for that character. */
  isPlaying: boolean;
}
