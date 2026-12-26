/** For the one click that is also sent while the character is handed back to its page. */
export interface InGameSlots {
  /** False, and nothing sent, unless our socket in the slot is in the game. */
  sendWhileInGame(slotId: string, message: { type: 'cyclopedia-request' }): boolean;
}
