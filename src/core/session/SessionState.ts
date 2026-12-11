/** The player's own character, as far as the messages told so far. */
export interface Player {
  name: string | null;
  level: number | null;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
}

/**
 * Everything one game session knows. Plain data only: it is copied to the window as it is.
 */
export interface SessionState {
  playerId: number | null;
  player: Player;
  /** Messages received per type that no handler reads yet: the to-do list of the client. */
  unhandledCounts: Record<string, number>;
}

export function createPlayer(): Player {
  return { name: null, level: null, vocation: null };
}

export function createSessionState(): SessionState {
  return { playerId: null, player: createPlayer(), unhandledCounts: {} };
}
