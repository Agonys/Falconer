/** One member of the game's party list. */
export interface InGamePartyMember {
  id: number;
  name: string;
  level: number;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string;
  healthPercent: number;
  manaPercent: number;
  isLeader: boolean;
}

/** Who is in the game in a game page, as its own socket says. */
export interface InGameCharacter {
  name: string;
  level: number | null;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
  /** Whole percents; null until the game said. */
  healthPercent: number | null;
  manaPercent: number | null;
  /** The hunt's name while hunting; null anywhere else. */
  huntName: string | null;
  isInCity: boolean;
  /** In the game's order; null when not in a party. */
  party: InGamePartyMember[] | null;
  isPartyLeader: boolean;
}

export interface GameViewCharacter {
  slotId: string;
  /** null: nobody is in the game in this page (signed out, the character list, left). */
  character: InGameCharacter | null;
}
