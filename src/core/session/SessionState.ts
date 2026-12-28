import type {
  ActionBar,
  ActionSets,
  BattleSettings,
  BattleStance,
  Cooldowns,
} from '@core/actionBar/ActionBar';
import type { DailyBosses } from '@core/bosses/DailyBosses';
import type { DailyBossInvite, DailyBossStartCall } from '@core/bosses/DailyBossNotices';
import type {
  DailyBossChatLine,
  DailyBossRefusal,
  DailyBossRoom,
  DailyBossRoomListing,
} from '@core/bosses/DailyBossRoom';
import type { Bosstiary } from '@core/bosstiary/Bosstiary';
import type { DailyRewardOffer } from '@core/dailyReward/DailyRewardOffer';
import type { DepotState } from '@core/depot/DepotState';
import { createDispatchState, type DispatchState } from '@core/dispatch/DispatchState';
import type { GuildChatLine, GuildDetails, GuildLogEntry, GuildNotice } from '@core/guild/Guild';
import { createHuntEntry, type HuntEntry } from '@core/hunt/HuntEntry';
import type { Imbuing } from '@core/imbuing/ImbuementShrine';
import { createMarketState, type MarketState } from '@core/market/Market';
import type { Prey, PreyResult } from '@core/prey/Prey';
import { createSocial, type Social } from '@core/social/Social';

/** The player's own character, as far as the messages told so far. */
export interface Player {
  name: string | null;
  level: number | null;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
}

/** How the player's own creature looks (`creature-appear`, `creature-outfit`). */
export interface Outfit {
  outfitId: number;
  colors: OutfitColors | null;
  /** The addons worn, as bits: 1 the first, 2 the second. */
  addons: number;
  /** The mount's appearance; null without one. */
  mountId: number | null;
}

/** One item, or one stack of them, as carried. */
/** What one of an item's imbuement slots holds (the inventory messages' `imbuements`). */
export interface Imbuement {
  /** Which of the item's slots, from 0. */
  slot: number;
  /** `vampirism-1`; the game names its picture by it. */
  id: string;
  /** `Basic Vampirism`. */
  name: string;
  /** 1 to 3. */
  tier: number;
  /** What it gives, in the game's words. */
  description: string;
  /** Hunting time left, and what a whole one lasts. */
  remainingMs: number;
  totalMs: number;
}

export interface CarriedItem {
  /** On a weapon that can be used to train: the skill it trains. */
  trains?: string;
  /** This very item or stack, wherever it moves; absent: not said. */
  uid?: number;
  /** Its kind in every list and message; `itemId` differs while some rings and boots are worn. */
  kindId: number;
  /** An equipment slot's is its look while worn. */
  itemId: number;
  count: number;
  /** The charges it has when full, on charged jewellery. */
  chargesTotal?: number;
  duration?: ItemDuration;
  /** What the message says it does: its name, attack, weight, the charges or time left… */
  stats: ItemStats;
  /** Absent: none. */
  imbuements?: Imbuement[];
  /** Which imbuement categories it takes, up to which tier; absent: none said. */
  imbuable?: { category: string; maxTier: number }[];
  /** The forge's tier (T1 up); absent: none. */
  tier?: number;
  /** What's left of its duration, 0 to 1; absent: all of it, or it has none. */
  durationLeft?: number;
  /** What keeps it out of a sale (`sellLocked`, `bound`, `imbuements`); absent: nothing does. */
  isSellLocked?: true;
  isBound?: true;
  isImbued?: true;
  /** Where it is worn (`armor`); absent: it can't be. */
  slot?: string;
  /** Several lie in one place: some of them can be moved, the rest stay. */
  isStackable?: true;
}

/** What the player carries, item by item (`player-inventory`, `inventory-delta`). */
/** The time an item has left, as last said: the game counts it down itself from there. */
export interface ItemDuration {
  remainingMs: number;
  totalMs: number;
  /** When `remainingMs` held (ms since 1970). */
  saidAtMs: number;
}

/** What wearing an item takes (`item-requirements`); an empty `vocations` is none. */
export interface ItemRequirement {
  level?: number;
  vocations?: string[];
}

export interface Inventory {
  /** By slot (`weapon`, `armor`, `backpack`…); an empty slot is null or absent. */
  equipment: Record<string, CarriedItem | null>;
  /** Every slot of each, in order; null is an empty one. */
  backpack: (CarriedItem | null)[];
  satchel: (CarriedItem | null)[];
}

export interface Vitals {
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  /**
   * Magic shield (sorcerers and druids): what it still absorbs, what it started with (0: none)
   * and how long it lasts, in ms, from the message that said so.
   */
  manaShield: number;
  manaShieldMax: number;
  manaShieldMs: number;
}

/** Experience and stamina, from `player-stats`. */
export interface Progress {
  /** Into the current level, out of `experienceNeeded` for the next. */
  experience: number;
  experienceNeeded: number;
  staminaMs: number;
  isStaminaDraining: boolean;
}

export interface PartyMember {
  id: number;
  name: string;
  level: number;
  vocation: string;
  healthPercent: number;
  manaPercent: number;
  /** The game's party counters: totals since the party's hunt began, and per second over it. */
  damage: number;
  healing: number;
  damagePerSecond: number;
  healingPerSecond: number;
  /** null when the game didn't say. */
  staminaMinutes: number | null;
  /** Accepts every proposal of the leader's without being asked. */
  followsLeader: boolean;
  /** Gold spent on supplies, while the party shares its costs; null when it doesn't. */
  spentGold: number | null;
}

/** The game's party list, in the game's own order. */
export interface Party {
  leaderId: number | null;
  members: PartyMember[];
  /** null until the game says anything about them. */
  sharedCosts: SharedCosts | null;
  /** The vote to remove a member that is running. */
  kickVote: KickVoteTally | null;
}

/** `party-update`'s `sharedCosts`, but for what each spent (`PartyMember.spentGold`). */
export interface SharedCosts {
  isActive: boolean;
  /** A proposal to share, or to stop, waits for the others. */
  isOfferPending: boolean;
  offerKind: 'on' | 'off';
  isInHunt: boolean;
}

export interface KickVoteTally {
  targetId: number;
  yes: number;
  needed: number;
}

/**
 * What one server batch (one tick) did by the player, until the next batch says it's over: a
 * spell's hits and heals come in the same batch as its cast, just before it.
 */
export interface PendingBatch {
  /** When it came, on this machine's clock. */
  at: number;
  /** The player's id: whose batch it is. */
  selfId: number;
  /** The player's spell, rune or potion in it: `spell:<spellId>`, `rune:<itemId>`, `potion:<itemId>`. */
  cast: string | null;
  /** The player's projectile in it without a cast: an auto-attack (`diamondarrow`, `smallice`). */
  projectile: string | null;
  /** The player's hits in it. */
  hits: number[];
  /** The weapon in hand when they landed. */
  weapon: EquippedItem | null;
  /** Health given back, to whom. */
  restores: { id: number; value: number }[];
  /** Who else cast something in it: their own heals aren't the player's. */
  casterIds: number[];
}

/** What came in the batches of one spell or rune of the player's. */
export interface CastTally {
  count: number;
  /** Batches with the player's hits in them. */
  withHits: number;
  /** Batches with health given back in them. */
  withHealing: number;
  /** The hits in its batches, by the auto-attack they'd be without it (`attack:…`, `melee…`). */
  hits: Record<string, number>;
  /** Health back to the player in its batches, and to others who didn't cast themselves. */
  healingSelf: number;
  healingOthers: number;
}

/**
 * One hunt, as we count it: the game's hunt clock, and what we added up from its messages since
 * we began counting (a connection that came in mid-hunt counts from then on).
 */
export interface HuntTally {
  /** The game's own id for this hunt session: its start, on the server's clock. */
  serverStartedAt: number;
  /** When it began, on this machine's clock. */
  startedAt: number;
  /** When we began counting: the rates are over this. */
  countingSince: number;
  /** Set when the player went back to the city: the clock stops. */
  endedAt: number | null;
  /** Experience each player near us gained (`experience-gain`), by player id. */
  experienceByPlayer: Record<number, number>;
  /** What the player's own hits did. */
  damage: number;
  /**
   * Hits and heals with no cast of the player's in their batch: `attack:<projectile>` or
   * `melee`, each with `@<weaponItemId>`, the weapon held then (none for a bow's or crossbow's
   * shots, which are their ammo's), and `other` for health back (regeneration, leech), and
   * potions' heals.
   */
  damageBySource: Record<string, number>;
  healingBySource: Record<string, number>;
  /** The names of the weapons that hit, by item id. */
  weaponNames: Record<number, string>;
  /**
   * Each cast's batches (`spell:<spellId>`, `rune:<itemId>`): what came with them, to tell an
   * attack (hits with most casts) from a heal (health back with most) from neither, and give
   * what came with the others to the auto-attack or to `other` (`summarizeSources`).
   */
  casts: Record<string, CastTally>;
  /** What the player looted (`loot-drop`): how many of each, by item id. */
  lootByItem: Record<number, number>;
  /** The potions and runes the player used, by item id: the hunt's waste. */
  suppliesByItem: Record<number, number>;
  /**
   * Monsters killed, by bestiary species (`cobraScout`): how much the player's bestiary count
   * rose. A party's kill raises every member's count, so two of ours in one party both count it.
   */
  killsBySpecies: Record<string, number>;
  /** Not counted by source yet: its batch may still have the cast to come. */
  batch: PendingBatch | null;
}

/** One stack the player got (`loot-drop`), for the drop history. */
export interface LootedDrop {
  /** The server's id of this stack: the same drop heard twice has the same one; null unsaid. */
  uid: number | null;
  itemId: number;
  count: number;
  /** In the hunt it dropped in; null: the hunt's list didn't say. */
  rarity: LootRarity | null;
  stats: ItemStats;
  /** When it came, on this machine's clock: the message has no time. */
  at: number;
  /** The hunt it came in (the game's start of it); null outside one. */
  huntStartedAt: number | null;
}

/** A boss room's fight, as the game's boss bar has it. */
export interface BossFight {
  /** The boss on the map, for its `creature-health`; null while not known. */
  creatureId: number | null;
  name: string;
  healthPercent: number | null;
  /** When the fight runs out, in ms since 1970; null while not said. */
  endsAt: number | null;
  isDefeated: boolean;
}

/** The last "… heading back to the city" line the server sent. */
export interface HuntReturn {
  /** `capacity`, `died`, `left`, `loggedOut`, `gold`, `stamina`, `routed`, `removed`; `youLeft`: the player's own "Leave hunt" (main's `CharacterReporter`). */
  reason: string;
  /** Who it's about; null: the character who got it. */
  name: string | null;
  /** The line as the server wrote it. */
  text: string;
  /** How many came this session: a new one even when the line is the same. */
  count: number;
}

/** A skill as the game's character card shows it: the level, and what gear adds to it. */
export interface SkillLevel {
  /** `fist`, `club`, `sword`, `axe`, `distance`, `shielding`, `magic`. */
  id: string;
  level: number;
  bonus: number;
}

/** The skills and combat numbers of `player-stats`. */
export interface Attributes {
  skills: SkillLevel[];
  attackMin: number;
  attackMax: number;
  armor: number;
  defense: number;
  /** Whole percents over the usual damage. */
  bestiaryDamage: number;
  forgeDust: number;
  forgeDustCap: number;
}

/** The training going on; its skill and time are null while the game hasn't said them. */
export interface TrainingState {
  /** `sword`, `magic`… */
  skill: string | null;
  /** To the next level. */
  etaMs: number | null;
  /** At a dummy with an exercise weapon: leaving the game offers to keep at it. */
  isExercise: boolean;
}

/**
 * Everything one game session knows. Plain data only: it is copied to the window as it is.
 */
export interface SessionState {
  playerId: number | null;
  player: Player;
  vitals: Vitals | null;
  /** null until `player-stats` came. */
  progress: Progress | null;
  /**
   * When the hunt session ends (ms since 1970, this machine's clock): `player-stats` says how
   * long is left (`huntSessionRemainingMs`), we add it to when the message came. null: not said,
   * or the game sent null.
   */
  huntSessionEndsAt: number | null;
  /** Whether the account is premium (`prey-state`); null until said. */
  isPremium: boolean | null;
  /** When premium ends, in ms since 1970 (`prey-state`); null when not said. */
  premiumEndsAt: number | null;
  /** The action bar (`action-bar-update`); null until said. */
  actionBar: ActionBar | null;
  /** What is cooling down (`player-vitals`, `player-stats`). */
  cooldowns: Cooldowns;
  /** The active set's name (`action-bar-presets`); null until said. */
  actionBarSets: ActionSets | null;
  /** The combat settings (`battle-settings-update`), as a saved set holds them. */
  battleStance: BattleStance | null;
  /** The same settings with what a set doesn't keep (kite, the member followed). */
  battleSettings: BattleSettings | null;
  /** Health and mana gained per tick (`player-stats`); null until said. */
  regeneration: { health: number; mana: number } | null;
  /** null until `player-stats` came. */
  attributes: Attributes | null;
  /** The prey slots (`prey-state`); null until said. */
  prey: Prey | null;
  /** The game's answer to the last prey action (`prey-result`). */
  preyResult: PreyResult | null;
  /** Friends and ignored names (`vip-list`, `ignore-list`). */
  social: Social;
  /** The traders and the auction house, as far as the player asked. */
  market: MarketState;
  /** The gold carried (`player-inventory`, `inventory-delta`); null until said. */
  gold: number | null;
  /**
   * The effects on the player, by id (`haste`, `twitch-stamina`), as the last `player-vitals` or
   * `player-stats` listed them. Only the player's own: the party list has none.
   */
  statusIds: string[];
  /** What the player holds in the weapon slot; null with nothing there or until the game said. */
  weapon: EquippedItem | null;
  /**
   * The ammo the server picks from for each shot, by the player's rules (`ammo-rules`), as item
   * ids: a shot's projectile is one of them (`diamondarrow`: the diamond arrow).
   */
  ammoItemIds: number[];
  /** How much the player can carry, in hundredths of an oz; null until `player-stats` came. */
  capacity: number | null;
  /**
   * What weighs on it, in hundredths of an oz: the backpack's slots, by index, and the
   * equipment, by slot. The satchel weighs nothing. null until `player-inventory` came.
   */
  carried: { backpack: Record<number, number>; equipment: Record<string, number> } | null;
  /** null until `player-inventory` came. */
  inventory: Inventory | null;
  /** null while the player hasn't opened it. */
  depot: DepotState | null;
  /** null until the player's own creature appeared. */
  outfit: Outfit | null;
  itemValues: ItemValues;
  /** The player's own choices of price, by item id (`analyzer-values`). */
  analyzerValues: Record<number, AnalyzerValue>;
  /** Where hunts put an item, by item id (`loot-destinations`); absent: the backpack. */
  lootDestinations: Record<number, 'backpack' | 'satchel'>;
  /** The current or last hunt; null until the game started one. */
  hunt: HuntTally | null;
  /** The last stack looted; a new object each time. null until one came. */
  lastDrop: LootedDrop | null;
  /** null: not in a party. */
  party: Party | null;
  /** Where the player is: `main-city`, or a hunt's id (`rat-hunt`). */
  scenarioId: string | null;
  /** The hunt route being run; null without one. `current` is the stop the run is at. */
  huntRouteRun: {
    huntIds: string[];
    /** Each stop's difficulty; null unsaid. */
    tiers: (number | null)[];
    current: number;
    leaderName: string | null;
    /** The current stop's difficulty. */
    tier: number | null;
    /** Where on its lap the walk is, from 0; null unsaid. */
    lapAt: number | null;
    /** The lap's length, in the same steps; null unsaid. */
    lapTotal: number | null;
    /** The party moves on to the next stop: the lap is over, or the route was changed. */
    isChanging: boolean;
    /** When this lap was started; null when the start wasn't heard. */
    lapStartedAt: number | null;
  } | null;
  /** The saved hunt route (`hunt-route`); `active` is the running one's stop. null until said. */
  huntRoute: { stops: { huntId: string; tier: number }[]; active: number | null } | null;
  /** The boss room the character is in; null anywhere else. */
  boss: BossFight | null;
  /** Hunt id → its name, from the game's hunt catalog. */
  huntNames: Record<string, string>;
  /** The hunt catalog, in the game's order; null until it came. */
  hunts: HuntSummary[] | null;
  /** The character's favourite hunts (`hunt-favorites`), by id; null until they came. */
  huntFavorites: string[] | null;
  /** The hunt about to start, and what the player is asked about it. */
  huntEntry: HuntEntry;
  /** null until it came. */
  cyclopedia: Cyclopedia | null;
  /** The daily reward to claim (`daily-reward-offer`); null once claimed, or with none. */
  dailyReward: DailyRewardOffer | null;
  /** null while the character isn't training (`training-update`). */
  training: TrainingState | null;
  /** How far each skill is into its level, in whole percents (`player-stats`); null until said. */
  skillPercents: Record<string, number> | null;
  /** null until one came. */
  huntReturn: HuntReturn | null;
  /**
   * The player's bestiary: kills of each species ever (`bestiary-progress`). The first message
   * lists every species killed so far, the later ones only the counts that changed. null until
   * the first came.
   */
  bestiary: Record<string, number> | null;
  /** Stages unlocked past each species' first, and the kills that complete a first stage. */
  bestiaryStages: Record<string, number>;
  bestiaryKillsRequired: number | null;
  /** null until `bestiary-progress` came. */
  bestiaryProgress: BestiaryProgress | null;
  /** The last line that answered an unlock; null until one came. */
  bestiaryUnlockAnswer: BestiaryUnlockAnswer | null;
  /** null until the player opened it. */
  bosstiary: Bosstiary | null;
  /** The daily bosses (`daily-boss-status`); null until said. */
  dailyBosses: DailyBosses | null;
  /** Open rooms by boss id (`daily-boss-rooms`); null until the player asked. */
  dailyBossRooms: Record<string, DailyBossRoomListing[]> | null;
  /** The room the character is in (`daily-boss-room`); null in none. */
  dailyBossRoom: DailyBossRoom | null;
  /** Its chat (`daily-boss-chat`), oldest first. */
  dailyBossChat: DailyBossChatLine[];
  /** An invitation to a boss room waiting for an answer. */
  dailyBossInvite: DailyBossInvite | null;
  /** The host's "Everyone is ready"; null once answered, or with nothing to ask. */
  dailyBossStartCall: DailyBossStartCall | null;
  /** The last refusal of a room (`daily-boss-refused`), until the next one is asked for. */
  dailyBossRefusal: DailyBossRefusal | null;
  /** How each monster species seen looks, by its bestiary species (`cobraScout`). */
  monsterLooks: Record<string, MonsterLook>;
  /** The character's guild (`guild-info`); null without one, or until said. */
  guild: {
    expeditions: GuildExpeditions | null;
    /** null when a field of it wasn't as expected. */
    details: GuildDetails | null;
  } | null;
  /** `guild-info` came: a null `guild` then means there is none. */
  isGuildKnown: boolean;
  /** The guild's history (`guild-log`), newest first; null until asked for. */
  guildLog: GuildLogEntry[] | null;
  /** The guild's chat (`guild-chat-history`, then `chat-message`); null until asked for. */
  guildChat: GuildChatLine[] | null;
  /** The game's last answer to a guild click. */
  guildNotice: GuildNotice | null;
  /** Experience the guild adds, in percent (`player-stats`); null until said. */
  guildBonusPercent: number | null;
  /** The account's Twitch link (`twitch-state`); null until said, or with no Twitch at all. */
  twitch: { isLinked: boolean; isBroadcasting: boolean } | null;
  dispatch: DispatchState;
  /** The shrine as last answered, for minimal mode's window. */
  imbuing: Imbuing;
  /** The items imbuements take (`imbuement-materials`). */
  imbuementMaterialIds: number[];
  /** The creature products among the market's items (`market-items`). */
  creatureProductIds: number[];
  /** By item id (`item-requirements`); an item left out takes nothing. */
  itemRequirements: Record<number, ItemRequirement>;
  /** Messages received per type that no handler reads yet: the to-do list of the client. */
  unhandledCounts: Record<string, number>;
}

/** The guild's kill assignments (`guild-info`, `guild-expeditions`). */
export interface GuildExpeditions {
  /** When new ones come (ms since 1970). */
  endsAt: number;
  assignments: ExpeditionAssignment[];
}

export interface ExpeditionAssignment {
  /** `restless-dead`. */
  familyId: string;
  label: string;
  tier: number;
  quota: number;
  progress: number;
  /** How many of the thresholds have paid. */
  milestonesPaid: number;
}

/** One hunt of the catalog (`hunt-catalog`): what the Hunt screen shows of it. */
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

export interface HuntMonster extends MonsterLook {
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

/** A line that answers `bestiary-unlock`: done, or refused. */
export interface BestiaryUnlockAnswer {
  text: string;
  isRefusal: boolean;
  /** How many came: what tells a new one from the last. */
  count: number;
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

/** A monster's statistics, as the game's Cyclopedia has them (`cyclopedia-catalog`). */
export interface MonsterStats {
  name: string;
  outfitId: number;
  outfitColors: MonsterLook['outfitColors'];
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

/** The game's Cyclopedia: monsters by its monster id (`frostTroll`), items by item id. */
export interface Cyclopedia {
  monsters: Record<string, MonsterStats>;
  items: Record<number, ItemStats>;
}

/** A monster as the game draws it (`creature-appear`, `hunt-catalog`). */
export interface MonsterLook {
  /** As the game writes it: `Cobra Scout`. */
  name: string;
  outfitId: number;
  outfitColors: OutfitColors | null;
}

/** Head, body, legs and feet, as the game numbers its outfit colours. */
export interface OutfitColors {
  head: number;
  body: number;
  legs: number;
  feet: number;
}

/** How the player wants an item counted in the game's analyzer; absent: its NPC price. */
export interface AnalyzerValue {
  mode: 'npc' | 'auction' | 'custom';
  /** The player's own price, with `custom`. */
  value: number | null;
}

/** The game's prices (`item-values`), by item id. */
export interface ItemValues {
  /** The NPCs' price: what a shop sells supplies for, and buys loot for. */
  npc: Record<number, number>;
  /** The market's; it can be far off for items hardly anyone trades. */
  auction: Record<number, number>;
}

/** An item in one of the player's equipment slots. */
export interface EquippedItem {
  /** Its look while worn: some change when equipped (a life ring). */
  itemId: number;
  /** As the game writes it: `glacial rod`, `bow of destruction`. */
  name: string;
  /** A bow or crossbow: its shots are the ammo's (`ammoType`). */
  usesAmmo: boolean;
}

export function createPlayer(): Player {
  return { name: null, level: null, vocation: null };
}

export function createSessionState(): SessionState {
  return {
    playerId: null,
    player: createPlayer(),
    vitals: null,
    progress: null,
    huntSessionEndsAt: null,
    isPremium: null,
    premiumEndsAt: null,
    actionBar: null,
    cooldowns: { groups: {}, actions: {} },
    actionBarSets: null,
    battleStance: null,
    battleSettings: null,
    regeneration: null,
    attributes: null,
    prey: null,
    preyResult: null,
    social: createSocial(),
    market: createMarketState(),
    gold: null,
    statusIds: [],
    weapon: null,
    ammoItemIds: [],
    capacity: null,
    carried: null,
    inventory: null,
    depot: null,
    outfit: null,
    itemValues: { npc: {}, auction: {} },
    analyzerValues: {},
    lootDestinations: {},
    hunt: null,
    lastDrop: null,
    party: null,
    scenarioId: null,
    huntRouteRun: null,
    huntRoute: null,
    boss: null,
    huntNames: {},
    hunts: null,
    huntFavorites: null,
    huntEntry: createHuntEntry(),
    cyclopedia: null,
    dailyReward: null,
    training: null,
    skillPercents: null,
    huntReturn: null,
    bestiary: null,
    bestiaryStages: {},
    bestiaryKillsRequired: null,
    bestiaryProgress: null,
    bestiaryUnlockAnswer: null,
    bosstiary: null,
    dailyBosses: null,
    dailyBossRooms: null,
    dailyBossRoom: null,
    dailyBossChat: [],
    dailyBossInvite: null,
    dailyBossStartCall: null,
    dailyBossRefusal: null,
    monsterLooks: {},
    guild: null,
    isGuildKnown: false,
    guildLog: null,
    guildChat: null,
    guildNotice: null,
    guildBonusPercent: null,
    twitch: null,
    dispatch: createDispatchState(),
    imbuing: { shrine: null, carriedThen: {}, answers: 0, result: null },
    imbuementMaterialIds: [],
    creatureProductIds: [],
    itemRequirements: {},
    unhandledCounts: {},
  };
}
