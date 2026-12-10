import type { Vocation } from '@renderer/game/vocations';

export type CharacterMode = 'regular' | 'minimal';

export interface Character {
  id: string;
  name: string;
  vocation: Vocation;
  level: number;
  isPartyLeader: boolean;
  activity: string;
  place: string;
  mode: CharacterMode;
  viewId: string;
  healthPercent: number;
  manaPercent: number;
  experiencePercent: number;
  experiencePerHour: number;
  profitPerHour: number;
  wastePerHour: number;
  sessionMinutes: number;
}
