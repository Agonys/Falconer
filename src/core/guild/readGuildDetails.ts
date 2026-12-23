import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';
import type { GuildApplication, GuildDetails, GuildMember, GuildRecruitment } from './Guild';
import { readGuildOfferings } from './readGuildOfferings';
import { readList } from './readList';

function isOptionalNumber(value: unknown): value is number | undefined {
  return value === undefined || isFiniteNumber(value);
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || isString(value);
}

function readMember(value: unknown): GuildMember | null {
  if (!isRecord(value)) return null;

  const { name, rankLevel, online, level, vocation, lastSeenAt, joinedAtMs } = value;
  if (!isString(name) || !isFiniteNumber(rankLevel) || typeof online !== 'boolean') return null;
  if (!isOptionalNumber(level) || !isOptionalString(vocation)) return null;
  if (!isOptionalNumber(lastSeenAt) || !isFiniteNumber(joinedAtMs)) return null;

  const { expeditionContribution, donatedGold, bankContribution } = value;
  if (!isFiniteNumber(expeditionContribution) || !isFiniteNumber(donatedGold)) return null;
  if (!isOptionalNumber(bankContribution)) return null;

  return {
    name,
    rankLevel,
    isOnline: online,
    level: level ?? null,
    vocation: vocation ?? null,
    lastSeenAt: online ? null : (lastSeenAt ?? null),
    joinedAt: joinedAtMs,
    expeditionPoints: expeditionContribution,
    donatedGold,
    bankPoints: bankContribution ?? 0,
  };
}

function readRecruitment(value: unknown): GuildRecruitment | null {
  if (!isRecord(value)) return null;

  const { open, minLevel, vocations, note, autoAccept } = value;
  if (typeof open !== 'boolean' || typeof autoAccept !== 'boolean') return null;
  if (!isFiniteNumber(minLevel) || !isString(note)) return null;
  if (!Array.isArray(vocations) || !vocations.every(isString)) return null;

  return { isOpen: open, minLevel, vocations, note, isAutoAccepting: autoAccept };
}

function readApplication(value: unknown): GuildApplication | null {
  if (!isRecord(value)) return null;

  const { name, level, vocation, message, atMs } = value;
  if (!isString(name) || !isFiniteNumber(level) || !isOptionalString(vocation)) return null;
  if (!isString(message) || !isFiniteNumber(atMs)) return null;

  return { name, level, vocation: vocation ?? null, message, at: atMs };
}

/** `guild-info`'s guild; null when a field isn't as expected. */
export function readGuildDetails(guild: Record<string, unknown>): GuildDetails | null {
  const { name, motd, memberCap, points, slotGold, rankTitles, yourRankLevel, bank } = guild;
  if (!isString(name) || !isString(motd)) return null;
  if (!isFiniteNumber(memberCap) || !isFiniteNumber(points)) return null;
  if (!isFiniteNumber(slotGold) || !isFiniteNumber(yourRankLevel)) return null;
  if (!Array.isArray(rankTitles) || !rankTitles.every(isString)) return null;
  if (!isRecord(bank) || !isFiniteNumber(bank.gold)) return null;

  const members = readList(guild.members, readMember);
  const recruitment = readRecruitment(guild.recruitment);
  const applications = readList(guild.applications ?? [], readApplication);
  const offerings = readGuildOfferings(guild);
  if (!members || !recruitment || !applications || offerings === undefined) return null;

  const { leaderAwaySinceMs, leaderClaimRank } = guild;
  const isLeaderAway = isFiniteNumber(leaderAwaySinceMs) && isFiniteNumber(leaderClaimRank);

  return {
    name,
    motd,
    memberCap,
    points,
    slotGold,
    rankTitles,
    rankLevel: yourRankLevel,
    members,
    recruitment,
    applications,
    bankGold: bank.gold,
    offerings,
    leaderAway: isLeaderAway ? { since: leaderAwaySinceMs, claimRankLevel: leaderClaimRank } : null,
  };
}
