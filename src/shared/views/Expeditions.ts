// The window's copy of the guild's expeditions: core and shared import nothing from each other.

export interface ExpeditionMonster {
  /** `Orc Shaman`. */
  name: string;
  /** null: the game hasn't said how it looks. */
  look: {
    outfitId: number;
    colors: { head: number; body: number; legs: number; feet: number } | null;
  } | null;
}

export interface Expedition {
  familyId: string;
  /** The assignment's name, as the game writes it: `Restless Dead`. */
  label: string;
  tier: number;
  /** Kills that complete it. */
  quota: number;
  progress: number;
  /** How many of the thresholds have paid. */
  milestonesPaid: number;
  /** Empty while the game's family list isn't read. */
  monsters: ExpeditionMonster[];
}

export interface GuildExpeditionsView {
  /** When new assignments come (ms since 1970). */
  endsAt: number;
  assignments: Expedition[];
}
