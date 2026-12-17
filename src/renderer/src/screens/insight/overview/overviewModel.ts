import type { Character } from '@renderer/types/character';
import type {
  InGameCharacter,
  InGameHunt,
  InGameKills,
  InGamePartyMember,
} from '@shared/views/GameViewCharacter';

const MS_PER_HOUR = 3_600_000;
/** Less than this counted, and a rate says more about luck than the hunt. */
const MIN_COUNTED_MS = 60_000;

/** One of our characters in the game. */
export interface OverviewCharacter {
  slotId: string;
  character: Character;
  inGame: InGameCharacter;
}

/** A party with our characters in it, or one of them alone. */
export interface OverviewGroup {
  key: string;
  /** Ours in it, in tile order. */
  characters: OverviewCharacter[];
  /** The game's party list, strangers included; null for a character alone. */
  members: InGamePartyMember[] | null;
}

function partyKey({ slotId, inGame }: OverviewCharacter): string {
  if (!inGame.party) return `solo-${slotId}`;
  if (inGame.partyLeaderId !== null) return `party-${inGame.partyLeaderId}`;

  return `party-${inGame.party
    .map((member) => member.id)
    .sort((first, second) => first - second)
    .join('-')}`;
}

/**
 * Our characters by party, so each shows once: two in the same party share a frame, one alone
 * has none. Parties come in the order of their first character's tile.
 */
export function groupByParty(characters: OverviewCharacter[]): OverviewGroup[] {
  const groups = new Map<string, OverviewGroup>();
  for (const entry of characters) {
    const key = partyKey(entry);
    const group = groups.get(key);
    if (group) group.characters.push(entry);
    else groups.set(key, { key, characters: [entry], members: entry.inGame.party });
  }

  return [...groups.values()];
}

/** How long the hunt has run, or ran: its own clock. */
export function huntDurationMs(hunt: InGameHunt, now: number): number {
  return Math.max(0, (hunt.endedAt ?? now) - hunt.startedAt);
}

/** An amount counted since `countingSince`, per hour; null until a minute was counted. */
export function perHour(amount: number, hunt: InGameHunt, now: number): number | null {
  const countedMs = (hunt.endedAt ?? now) - hunt.countingSince;
  if (countedMs < MIN_COUNTED_MS) return null;

  return (amount / countedMs) * MS_PER_HOUR;
}

/**
 * The tally that saw the most of the party's hunt: two of ours in one party both count the
 * same experience, so one is enough, the one that began first.
 */
export function longestTally(characters: OverviewCharacter[]): InGameHunt | null {
  let longest: InGameHunt | null = null;
  for (const { inGame } of characters) {
    if (inGame.hunt && (!longest || inGame.hunt.countingSince < longest.countingSince))
      longest = inGame.hunt;
  }

  return longest;
}

/** The experience the whole party gained near us, while our tally counted. */
export function partyExperience(members: InGamePartyMember[], hunt: InGameHunt): number {
  return members.reduce((sum, member) => sum + (hunt.experienceByPlayer[member.id] ?? 0), 0);
}

/** One species the party killed. */
export interface PartyKills extends InGameKills {
  species: string;
}

/**
 * What the party killed, the most first. A kill raises the bestiary of every member who shares
 * it, so ours in one party each count the same kills: each species' kills are the most any of
 * ours counted, not their sum. One who began counting later, or was away a while, counts fewer.
 */
export function partyKills(characters: OverviewCharacter[]): PartyKills[] {
  const kills = new Map<string, PartyKills>();
  for (const { inGame } of characters) {
    for (const [species, counted] of Object.entries(inGame.hunt?.kills ?? {})) {
      const known = kills.get(species);
      if (!known || counted.count > known.count) {
        kills.set(species, { ...counted, species, look: counted.look ?? known?.look ?? null });
      } else if (!known.look && counted.look) known.look = counted.look;
    }
  }

  return [...kills.values()].sort(
    (first, second) => second.count - first.count || first.name.localeCompare(second.name),
  );
}

/**
 * How long the hunt session has left, or null. The game's own code sends a time to free accounts
 * while they hunt and null to premium ones ("premium hunts have no session limit").
 */
export function sessionLeftMs(endsAt: number | null, now: number): number | null {
  return endsAt === null ? null : Math.max(0, endsAt - now);
}

/** What the party members' own counters sum to. */
export interface PartyMoney {
  profit: number;
  waste: number;
}

/** The sum of the profit and waste of the party's members that are ours; null: none counted. */
export function partyMoney(characters: OverviewCharacter[]): PartyMoney | null {
  const counted = characters.flatMap(({ inGame }) => (inGame.hunt ? [inGame.hunt] : []));
  if (counted.length === 0) return null;

  return {
    profit: counted.reduce((sum, hunt) => sum + hunt.lootValue, 0),
    waste: counted.reduce((sum, hunt) => sum + hunt.waste, 0),
  };
}

/** `1:07`: hours and minutes. */
export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60_000);

  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}
