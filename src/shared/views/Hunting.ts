/** The combat settings in use, as the game keeps them. */
export interface BattleSettings {
  /** `defensive`, `balanced`, `aggressive`. */
  stance: string;
  /** `chase`, `keep-distance`. */
  movement: string;
  /** Tiles held from enemies under `keep-distance`: 2 to 4. */
  keepDistance: number;
  /** `nearest`, `boss`, `follow-party-leader`, `follow-party-member`, `lowest-health`… */
  targetStrategy: string;
  /** false: off; absent: on. It works only under `keep-distance`. */
  kite?: boolean;
  /** The party member followed, under `follow-party-member`. */
  followPlayerId?: number;
}

/** One click on the hunting controls: what the clicked one is to be. */
export type BattleClick =
  | { kind: 'stance'; stance: string }
  /** 1: chase the enemies; 2 to 4: keep that many tiles from them. */
  | { kind: 'distance'; tiles: number }
  | { kind: 'kite'; isOn: boolean }
  | { kind: 'target'; targetStrategy: string; followPlayerId?: number };

export interface HuntingView {
  /** null until the game said them. */
  settings: BattleSettings | null;
  /** Health and mana gained per tick; null until said. */
  regeneration: { health: number; mana: number } | null;
}
