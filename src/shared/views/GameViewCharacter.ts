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

/** A magic shield over the mana, drawn as the game draws it on its own mana bar. */
export interface ManaShield {
  /** What it still absorbs, in whole percents of the full mana bar (at most the mana left). */
  percent: number;
  /** When it runs out, in ms since 1970, to the second. */
  endsAt: number;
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
  /** The magic shield while it lasts; null without one. */
  manaShield: ManaShield | null;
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
