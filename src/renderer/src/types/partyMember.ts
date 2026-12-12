import type { Vocation } from '@renderer/game/vocations';
import type { ManaShield } from '@shared/views/GameViewCharacter';

/** One line of the rail's party list. */
export interface PartyMember {
  id: string;
  name: string;
  vocation: Vocation;
  level: number;
  healthPercent: number;
  manaPercent: number;
  /**
   * Only for our own characters: the game sends a party member's shield to nobody else, so
   * it comes from that character's own game page.
   */
  manaShield: ManaShield | null;
  isLeader: boolean;
  /** The focused pane's character. */
  isFocused: boolean;
}
