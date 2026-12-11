/** The game's state service (Angular): only what the tweaks use. */
export interface GameState {
  /** The game's own "Spell effects opacity" option, in percent (30–100), a signal. */
  spellEffectOpacity?: () => number;
  /** Sets it as the game's Options slider does, and stores it in the page. */
  setSpellEffectOpacity?: (percent: number) => void;
}
