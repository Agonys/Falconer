import type { Vocation } from '@renderer/game/vocations';

export type CharacterMode = 'regular' | 'minimal';

export interface Character {
  id: string;
  name: string;
  vocation: Vocation;
  /** Null until the game said. */
  level: number | null;
  isPartyLeader: boolean;
  activity: string;
  place: string;
  mode: CharacterMode;
  viewId: string;
  /** Null until something measures them (Insight, step H1). */
  experiencePerHour: number | null;
  profitPerHour: number | null;
  wastePerHour: number | null;
  sessionMinutes: number | null;
}
