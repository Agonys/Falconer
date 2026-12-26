/** One member of the game's party list. */
export interface InGamePartyMember {
  id: number;
  name: string;
  level: number;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string;
  healthPercent: number;
  manaPercent: number;
  /** The game's party counters: totals since the party's hunt began, and per second over it. */
  damage: number;
  healing: number;
  damagePerSecond: number;
  healingPerSecond: number;
  staminaMinutes: number | null;
  /** Gold spent on supplies, while the party shares its costs; null when it doesn't. */
  spentGold: number | null;
  isLeader: boolean;
}

/** The current or last hunt, as we counted it (Insight → Overview). */
export interface InGameHunt {
  /** ms since 1970, on this machine's clock. */
  startedAt: number;
  /** When we began counting: the rates are over this. */
  countingSince: number;
  /** null while the hunt goes on. */
  endedAt: number | null;
  /** Experience each player near us gained since `countingSince`, by player id. */
  experienceByPlayer: Record<number, number>;
  /** What the player's own hits did since `countingSince`. */
  damage: number;
  /**
   * By source: `spell:<spellId>`, `rune:<itemId>`, `potion:<itemId>`, `attack:<projectile>`,
   * `melee`, and for healing, `other` (regeneration, leech). Health only. `melee` and a rod's or
   * wand's `attack` end in `@<weaponItemId>`, the weapon held then.
   */
  damageBySource: Record<string, number>;
  healingBySource: Record<string, number>;
  /** The names of the weapons that hit, by item id. */
  weaponNames: Record<number, string>;
  /**
   * In gold since `countingSince`, as the game's analyzer prices items (NPC price, or the
   * player's choice): what the player looted, and the potions and runes they used.
   */
  lootValue: number;
  waste: number;
  /** Monsters killed since `countingSince`, by bestiary species (`cobraScout`). */
  kills: Record<string, InGameKills>;
}

/** One species' kills in a hunt, with how it looks. */
export interface InGameKills {
  /** As the game writes it: `Cobra Scout`. */
  name: string;
  count: number;
  /** null: not seen in this session, so no picture. */
  look: {
    outfitId: number;
    outfitColors: { head: number; body: number; legs: number; feet: number } | null;
  } | null;
}

/** A magic shield over the mana, drawn as the game draws it on its own mana bar. */
export interface ManaShield {
  /** What it still absorbs, in whole percents of the full mana bar (at most the mana left). */
  percent: number;
  /** When it runs out, in ms since 1970, to the second. */
  endsAt: number;
}

/** The numbers behind the bars (minimal mode's Character screen). */
export interface CharacterStats {
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  /** Into the current level, out of `experienceNeeded` for the next; null until said. */
  experience: number | null;
  experienceNeeded: number | null;
  /** Whole minutes, so its countdown doesn't send the character every second. */
  staminaMinutes: number | null;
  isStaminaDraining: boolean;
  /** The Twitch viewer bonus: stamina ×1.5. */
  hasTwitchStamina: boolean;
  /**
   * In hundredths of an oz, as the game counts: all it can carry, and what's left once the
   * backpack and equipment are counted (below 0 when overloaded). null until the game said.
   */
  capacity: number | null;
  freeCapacity: number | null;
}

/** The boss of the room the character is in. */
export interface InGameBoss {
  name: string;
  /** null while there is no fight. */
  healthPercent: number | null;
  /** When the fight runs out, in ms since 1970, to the second; null while not said. */
  endsAt: number | null;
  isDefeated: boolean;
}

/** The training going on; what the game hasn't said is null. */
export interface InGameTraining {
  /** `sword`, `magic`… */
  skill: string | null;
  /** How far the skill is into its level, in whole percents. */
  percent: number | null;
  /** To the next level. */
  etaMs: number | null;
  /** At a dummy with an exercise weapon. */
  isExercise: boolean;
}

/** Who is in the game in a game page, as its own socket says. */
export interface InGameCharacter {
  /** The game's id for the player: the party lists members by it. */
  playerId: number | null;
  name: string;
  level: number | null;
  /** As the game writes it: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
  /** Whole percents; null until the game said. */
  healthPercent: number | null;
  manaPercent: number | null;
  /** null until the game said its health and mana. */
  stats: CharacterStats | null;
  /** The magic shield while it lasts; null without one. */
  manaShield: ManaShield | null;
  /** The boss room's fight; null outside one. */
  boss: InGameBoss | null;
  /** The hunt's name while hunting; null anywhere else. */
  huntName: string | null;
  isInCity: boolean;
  /** In the city or its training ground: where training can start. */
  isInTown: boolean;
  /** null while not training. */
  training: InGameTraining | null;
  /** In the game's order; null when not in a party. */
  party: InGamePartyMember[] | null;
  /** Who leads the party: two of our characters with the same leader are in one party. */
  partyLeaderId: number | null;
  isPartyLeader: boolean;
  hunt: InGameHunt | null;
  /** When the hunt session ends, in ms since 1970 to the minute; null when not said. */
  huntSessionEndsAt: number | null;
  /** The account's status; null until the game said. */
  isPremium: boolean | null;
  /** The ammo a bow's or crossbow's shots may be, as item ids: each shot is one of them. */
  ammoItemIds: number[];
}

export interface GameViewCharacter {
  slotId: string;
  /** null: nobody is in the game in this page (signed out, the character list, left). */
  character: InGameCharacter | null;
}
