/** The game's Phaser loop: only what the tweaks use. */
export interface GameLoop {
  /** The game's step, called on every frame it draws. */
  callback: (time: number, delta: number) => void;
  /** Frames per second; 0 is none. The game sets 60. */
  fpsLimit: number;
  /** Restarts the loop. */
  setFPSLimit: (limit: number) => unknown;
}

/** The game's switches for what the map draws (its developer panel sets them). */
export interface VisualFeatures {
  readonly lighting: boolean;
}

/** The game's world scene (Phaser): only what the tweaks use. */
export interface GameScene {
  game: { loop: GameLoop };
  devVisualFeatures?: VisualFeatures;
  /** The alpha a new spell effect or missile is drawn with; the game keeps it at 0.3–1. */
  spellEffectAlpha?: number;
}
