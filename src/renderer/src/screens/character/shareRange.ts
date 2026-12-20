/** The game's `1.5`: how far apart two levels may be and still share experience. */
const SHARE_LEVEL_RATIO = 1.5;

/** The levels a character of this level shares experience with, by the game's own formula. */
export function shareRange(level: number): { min: number; max: number } {
  return {
    min: Math.ceil(level / SHARE_LEVEL_RATIO),
    max: Math.floor(level * SHARE_LEVEL_RATIO),
  };
}
