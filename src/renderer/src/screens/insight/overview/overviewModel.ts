import { abbreviateVocation, readGameVocation } from '@renderer/game/vocations';
import type { Character } from '@renderer/types/character';
import type {
  InGameCharacter,
  InGameHunt,
  InGameKills,
  InGamePartyMember,
} from '@shared/views/GameViewCharacter';

export const MS_PER_HOUR = 3_600_000;
/** Less than this counted, and a rate says more about luck than the hunt. */
const MIN_COUNTED_MS = 60_000;
const MS_PER_SECOND = 1_000;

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

/** Exp per hour based on second metric. */
export function perHour(amount: number, hunt: InGameHunt, now: number): number | null {
  const perSecond = expPerSecond(amount, hunt, now);
  const expPerHour = perSecond ? perSecond * (MS_PER_HOUR / 1000) : null;

  return expPerHour;
}

/** An amount counted since `countingSince`, per second; null until a second was counted. */
export function expPerSecond(amount: number, hunt: InGameHunt, now: number): number | null {
  const countedMs = (hunt.endedAt ?? now) - hunt.countingSince;
  if (countedMs < MS_PER_SECOND) return null;

  return (amount / countedMs) * MS_PER_SECOND;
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

/** The money of the party's members that are ours. */
export interface PartyMoney {
  profit: number;
  waste: number;
  balance: number;
  /** null until any of ours counted a minute. */
  profitPerHour: number | null;
  wastePerHour: number | null;
  balancePerHour: number | null;
}

/**
 * Each character counts since its own moment, so the party's rate is the sum of their rates,
 * not the total over one duration.
 */
function sumPerHour(
  hunts: InGameHunt[],
  amountOf: (hunt: InGameHunt) => number,
  now: number,
): number | null {
  const rates = hunts.flatMap((hunt) => perHour(amountOf(hunt), hunt, now) ?? []);
  if (rates.length === 0) return null;

  return rates.reduce((sum, rate) => sum + rate, 0);
}

/** The sum of the profit and waste of the party's members that are ours; null: none counted. */
export function partyMoney(characters: OverviewCharacter[], now: number): PartyMoney | null {
  const hunts = characters.flatMap(({ inGame }) => (inGame.hunt ? [inGame.hunt] : []));
  if (hunts.length === 0) return null;

  const profit = hunts.reduce((sum, hunt) => sum + hunt.lootValue, 0);
  const waste = hunts.reduce((sum, hunt) => sum + hunt.waste, 0);

  return {
    profit,
    waste,
    balance: profit - waste,
    profitPerHour: sumPerHour(hunts, (hunt) => hunt.lootValue, now),
    wastePerHour: sumPerHour(hunts, (hunt) => hunt.waste, now),
    balancePerHour: sumPerHour(hunts, (hunt) => hunt.lootValue - hunt.waste, now),
  };
}

/** One member's part of the damage the party's counters show. */
export interface DamageShare {
  id: number;
  name: string;
  /** `ED`, as players shorten the vocation; null when unknown. */
  initials: string | null;
  damage: number;
  /** 0–100. */
  percent: number;
}

function vocationInitials(gameName: string, level: number): string | null {
  const vocation = readGameVocation(gameName, level);

  return vocation === 'None' ? null : abbreviateVocation(vocation);
}

/** Every member's part of the party's damage. */
export function damageShares(members: InGamePartyMember[]): DamageShare[] {
  const total = members.reduce((sum, member) => sum + member.damage, 0);

  return members.map(({ id, name, vocation, level, damage }) => ({
    id,
    name,
    initials: vocationInitials(vocation, level),
    damage,
    percent: total > 0 ? (damage / total) * 100 : 0,
  }));
}

/** One species in the kills list. */
export interface KillRow extends PartyKills {
  /** Of all the party's kills, 0–100. */
  percent: number;
  /** null until a minute was counted. */
  perHour: number | null;
}

export interface KillSummary {
  total: number;
  perHour: number | null;
  rows: KillRow[];
}

/** The party's kills with their shares and rates, over the tally that counted longest. */
export function summarizeKills(
  kills: PartyKills[],
  tally: InGameHunt | null,
  now: number,
): KillSummary {
  const total = kills.reduce((sum, kill) => sum + kill.count, 0);
  const rateOf = (count: number): number | null => (tally ? perHour(count, tally, now) : null);

  return {
    total,
    perHour: rateOf(total),
    rows: kills.map((kill) => ({
      ...kill,
      percent: total > 0 ? (kill.count / total) * 100 : 0,
      perHour: rateOf(kill.count),
    })),
  };
}

/**
 * formatWithUnits = false -> `1:07`: hours and minutes.
 *
 * formatWithUnits = true -> `1h 07min`
 */
export function formatDuration(ms: number, formatWithUnits = false): string {
  const minutes = Math.floor(ms / 60_000);
  const hours = Math.floor(minutes / 60);
  const stringifiedMinutes = String(minutes & 60).padStart(2, '0');

  if (formatWithUnits) {
    const hoursString = hours > 0 ? `${hours}h ` : '';
    return `${hoursString}${stringifiedMinutes} min`;
  }

  return `${hours}:${stringifiedMinutes}`;
}
