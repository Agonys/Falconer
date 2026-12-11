import type { Vocation } from '@renderer/game/vocations';

/** One line of the rail's party list. */
export interface PartyMember {
  id: string;
  name: string;
  vocation: Vocation;
  level: number;
  healthPercent: number;
  manaPercent: number;
  isLeader: boolean;
  /** The focused pane's character. */
  isFocused: boolean;
}
