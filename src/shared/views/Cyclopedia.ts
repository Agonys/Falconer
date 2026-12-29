import type { LootRarity } from './HuntSummary';
import type { ItemValues } from './ItemValues';

/** A monster's statistics, as the game's Cyclopedia has them (`cyclopedia-catalog`). */
export interface MonsterStats {
  name: string;
  outfitId: number;
  outfitColors: { head: number; body: number; legs: number; feet: number } | null;
  maxHealth: number;
  experience: number;
  speed: number;
  attack: { min: number; max: number; intervalMs: number };
  /** Percent of each damage it resists; negative: a weakness. */
  elements: Record<string, number>;
  drops: MonsterDrop[];
  /** `Undead`. */
  bestiaryClass: string;
  /** Kills that complete its bestiary entry. */
  killsRequired: number;
}

export interface MonsterDrop {
  itemId: number;
  rarity: LootRarity;
  /** The most one drop gives; null when it is one. */
  max: number | null;
}

/** What the Cyclopedia says of an item; 0, null or empty where it says nothing. */
export interface ItemStats {
  name: string;
  /** Where it is worn (`weapon`, `ring`); absent: nowhere. */
  slot?: string;
  /** A weapon's kind (`sword`, `distance`); absent: a wand or a rod, or no weapon. */
  attackSkill?: string;
  /** What it shoots: `arrow` or `bolt`. */
  ammoType?: string;
  attack: number;
  defense: number;
  armor: number;
  /** Hundredths of an ounce. */
  weight: number;
  range: number;
  classification: number;
  imbuementSlots: number;
  charges: number;
  durationMs: number;
  magicLevelBonus: number;
  speedBonus: number;
  elementalDamage: number;
  elementalType: string | null;
  lifeLeech: number;
  manaLeech: number;
  criticalChance: number;
  criticalExtra: number;
  /** A shot's extra damage at one distance, in squares; absent: none. */
  perfectShot?: { damage: number; range: number };
  twoHanded: boolean;
  skillBonuses: Record<string, number>;
  protection: Record<string, number>;
  regeneration: { health: number; mana: number } | null;
}

/** What wearing an item takes (`item-requirements`); an empty `vocations` is none. */
export interface ItemRequirement {
  level?: number;
  vocations?: string[];
}

/** The game's Cyclopedia: monsters by its monster id (`frostTroll`), items by item id. */
export interface Cyclopedia {
  monsters: Record<string, MonsterStats>;
  items: Record<number, ItemStats>;
}

export interface CyclopediaAnswer {
  /** null: the app doesn't have it yet. */
  cyclopedia: Cyclopedia | null;
  /** The NPCs' and the market's prices, as last told. */
  values: ItemValues;
  /** By item id, as last told. */
  requirements: Record<number, ItemRequirement>;
  /** The game was just asked for the Cyclopedia: it comes by `game-views:cyclopedia`. */
  isAsked: boolean;
}
