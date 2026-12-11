/** Who is in the game in a game page, as its own socket says. */
export interface InGameCharacter {
  name: string;
  level: number | null;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
}

export interface GameViewCharacter {
  slotId: string;
  /** null: nobody is in the game in this page (signed out, the character list, left). */
  character: InGameCharacter | null;
}
