// The window's copy of the core's inventory and outfit: core and shared import nothing from
// each other.

import type { AnalyzerChoice } from '@shared/lootColors/pickItemValue';
import type { Bosstiary } from './Bosstiary';
import type { ItemRequirement, ItemStats } from './Cyclopedia';
import type { DailyBossEntry, DailyBosses } from './DailyBosses';
import type { DispatchView } from './DispatchLoot';
import type { GuildExpeditionsView } from './Expeditions';
import type { LootDestination } from './ItemClick';

export interface SheetImbuement {
  slot: number;
  id: string;
  name: string;
  tier: number;
  description: string;
  remainingMs: number;
  totalMs: number;
}

export interface SheetItem {
  /** On a training weapon: the skill it trains. */
  trains?: string;
  /** This very item or stack, wherever it moves; absent: not said. */
  uid?: number;
  /** Its kind in every list and message; `itemId` differs while some rings and boots are worn. */
  kindId: number;
  itemId: number;
  count: number;
  /** What it does, as the game said of this one. */
  stats: ItemStats;
  /** Absent: none. */
  imbuements?: SheetImbuement[];
  /** Which imbuement categories it takes, up to which tier; absent: none said. */
  imbuable?: { category: string; maxTier: number }[];
  /** The forge's tier (T1 up); absent: none. */
  tier?: number;
  /** What's left of its duration, 0 to 1; absent: all of it, or it has none. */
  durationLeft?: number;
  /** The charges it has when full, on charged jewellery. */
  chargesTotal?: number;
  /** The time it has left as of `saidAtMs` (ms since 1970), of `totalMs`. */
  duration?: { remainingMs: number; totalMs: number; saidAtMs: number };
  /** Worn on a hunt: its time is running out. */
  isRunningDown?: true;
  requirement?: ItemRequirement;
  isSellLocked?: true;
  isBound?: true;
  isImbued?: true;
  /** Where it is worn (`armor`); absent: it can't be. */
  slot?: string;
  /** Several lie in one place: some of them can be moved, the rest stay. */
  isStackable?: true;
  /** What the game's tooltip calls it; absent: neither. */
  material?: 'imbuement' | 'creature';
  /** The NPCs' and the market's price of one; absent: not said. */
  npcValue?: number;
  auctionValue?: number;
  /** The player's menu → Analyzer value for it; absent: never set. */
  analyzerValue?: AnalyzerChoice;
  /** Where hunts put it; absent: the backpack. */
  lootDestination?: LootDestination;
}

export interface SheetChestPile {
  id: string;
  item: SheetItem;
}

export interface SheetChest {
  gold: number;
  goldCapacity: number;
  /** The next capacity and what it costs; null: the last one is had. */
  goldExpansion: { phase: number; capacity: number; price: number } | null;
  /** The slots opened, of `totalSlotCount`. */
  slotCount: number;
  totalSlotCount: number;
  /** What the next slot costs; null: all are open. */
  nextSlotPrice: number | null;
  piles: SheetChestPile[];
  isBusy: boolean;
}

export interface SheetMonster {
  /** Its bestiary species (`cobraScout`). */
  id: string;
  name: string;
  outfitId: number;
  outfitColors: { head: number; body: number; legs: number; feet: number } | null;
}

export interface SheetSkill {
  /** `fist`, `club`, `sword`, `axe`, `distance`, `shielding`, `magic`. */
  id: string;
  level: number;
  /** What gear adds to it, not counted in `level`. */
  bonus: number;
}

export interface SheetAttributes {
  skills: SheetSkill[];
  attackMin: number;
  attackMax: number;
  armor: number;
  defense: number;
  /** Whole percents over the usual damage. */
  bestiaryDamage: number;
  forgeDust: number;
  forgeDustCap: number;
}

/** How much of the bestiary is complete, and what it gives (`bestiary-progress`). */
export interface BestiaryProgress {
  /** Species with their first stage done, of `total`. */
  completed: number;
  total: number;
  /** Whole percents over the usual. */
  experiencePercent: number;
  damagePercent: number;
  bossLootPercent: number;
}

/** What the Character screen is told of a slot's character, beyond its tile's numbers. */
export interface CharacterSheet {
  /** null until the player's own creature appeared. */
  outfit: {
    outfitId: number;
    colors: { head: number; body: number; legs: number; feet: number } | null;
    addons: number;
    mountId: number | null;
  } | null;
  /** null until `player-stats` came. */
  attributes: SheetAttributes | null;
  /** When premium ends, in ms since 1970; null when not said. */
  premiumEndsAt: number | null;
  /** null until `player-inventory` came. */
  inventory: {
    equipment: Record<string, SheetItem | null>;
    backpack: (SheetItem | null)[];
    satchel: (SheetItem | null)[];
  } | null;
  dispatch: DispatchView;
  /** null while the player hasn't opened it. */
  depot: {
    /** null until the game sent it. */
    slots: (SheetItem | null)[] | null;
    /** The category order last sorted by; empty: never. */
    sortCategories: string[];
    /** When the next sort may go (ms since 1970); null: now. */
    sortReadyAt: number | null;
    /** null until its tab was opened and the game answered. */
    chest: SheetChest | null;
  } | null;
  /** The items an imbuement takes (`imbuement-materials`), for items not carried too. */
  imbuementMaterialIds: number[];
  /** The market's creature products, the same way. */
  creatureProductIds: number[];
  /** The gold carried; null until said. */
  gold: number | null;
  /** The Twitch viewer bonuses on: `twitch-stamina`, `twitch-loot`, `twitch-follow`. */
  twitchBonusIds: string[];
  /** The account's Twitch link; null until the game said. */
  twitch: { isLinked: boolean; isBroadcasting: boolean } | null;
  /** null until `bestiary-progress` came. */
  bestiary: {
    kills: Record<string, number>;
    stages: Record<string, number>;
    killsRequired: number | null;
    /** null until said. */
    progress: BestiaryProgress | null;
    /** The last line that answered an unlock; `count` tells a new one from the last. */
    unlockAnswer: { text: string; isRefusal: boolean; count: number } | null;
  } | null;
  /** null until the player opened the Bosstiary. */
  bosstiary: Bosstiary | null;
  /** null until the player opened Adventures' Bosses. */
  dailyBosses: DailyBosses | null;
  bossEntry: DailyBossEntry;
  /** The monsters of the hunt the character is on; null anywhere else. */
  hunt: {
    name: string;
    monsters: SheetMonster[];
    /** Kills of each species since `countingSince` (ms since 1970); null once it ended. */
    tally: { kills: Record<string, number>; countingSince: number } | null;
  } | null;
  /** The monsters of the route's other hunts; empty without a route. */
  routeMonsters: SheetMonster[];
  /** null without a guild, or until the game said. */
  expeditions: GuildExpeditionsView | null;
}
