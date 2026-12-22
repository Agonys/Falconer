/** One hunt of the game's catalog (`hunt-catalog`), for minimal mode's Hunt screen. */
export interface HuntSummary {
  id: string;
  name: string;
  description: string;
  /** Closed for now by the game's operators; absent: open. */
  isClosed?: true;
  monsters: HuntMonster[];
  /** The monster the game shows as the hunt's face. */
  portraitIndex: number;
  /** Everything the hunt drops. */
  loot: HuntLoot[];
  /** Its difficulties, in the game's order. */
  tiers: HuntTier[];
  /** The player's best runs there; null without one. */
  bests: { solo: HuntRecord | null; party: HuntRecord | null };
}

export interface HuntMonster {
  name: string;
  outfitId: number;
  /** Head, body, legs and feet, as the game numbers its outfit colours. */
  outfitColors: { head: number; body: number; legs: number; feet: number } | null;
  /** The monster's id in the Cyclopedia (`MonsterStats`). */
  bestiaryId: string | null;
  /** Percent resisted per element (`fire`); negative is a weakness. */
  elements: Record<string, number>;
}

export type LootRarity = 'common' | 'uncommon' | 'semi-rare' | 'rare' | 'very-rare';

export interface HuntLoot {
  itemId: number;
  name: string;
  rarity: LootRarity;
}

export interface HuntTier {
  /** Its number in the game's messages. */
  index: number;
  name: string;
  /** Closed for now by the game's operators; absent: open. */
  isClosed?: true;
  monsterCount: number;
  /** Which of the hunt's `monsters` it has. */
  monsterIndexes: number[];
  loot: HuntLoot[];
}

export interface HuntRecord {
  experiencePerHour: number;
  /** Profit in gold; negative is a loss. */
  balancePerHour: number;
}
