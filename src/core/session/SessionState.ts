/** The player's own character, as far as the messages told so far. */
export interface Player {
  name: string | null;
  level: number | null;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
}

export interface Vitals {
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  /**
   * Magic shield (sorcerers and druids): what it still absorbs, what it started with (0: none)
   * and how long it lasts, in ms, from the message that said so.
   */
  manaShield: number;
  manaShieldMax: number;
  manaShieldMs: number;
}

export interface PartyMember {
  id: number;
  name: string;
  level: number;
  vocation: string;
  healthPercent: number;
  manaPercent: number;
}

/** The game's party list, in the game's own order. */
export interface Party {
  leaderId: number | null;
  members: PartyMember[];
}

/** The last "… heading back to the city" line the server sent. */
export interface HuntReturn {
  /** `capacity`, `died`, `left`, `loggedOut`, `gold`, `stamina`, `routed`, `removed`. */
  reason: string;
  /** Who it's about; null: the character who got it. */
  name: string | null;
  /** The line as the server wrote it. */
  text: string;
  /** How many came this session: a new one even when the line is the same. */
  count: number;
}

/**
 * Everything one game session knows. Plain data only: it is copied to the window as it is.
 */
export interface SessionState {
  playerId: number | null;
  player: Player;
  vitals: Vitals | null;
  /** null: not in a party. */
  party: Party | null;
  /** Where the player is: `main-city`, or a hunt's id (`rat-hunt`). */
  scenarioId: string | null;
  /** Hunt id → its name, from the game's hunt catalog. */
  huntNames: Record<string, string>;
  /** null until one came. */
  huntReturn: HuntReturn | null;
  /** Messages received per type that no handler reads yet: the to-do list of the client. */
  unhandledCounts: Record<string, number>;
}

export function createPlayer(): Player {
  return { name: null, level: null, vocation: null };
}

export function createSessionState(): SessionState {
  return {
    playerId: null,
    player: createPlayer(),
    vitals: null,
    party: null,
    scenarioId: null,
    huntNames: {},
    huntReturn: null,
    unhandledCounts: {},
  };
}
