import {
  canActivate,
  canRerollItem,
  canRerollPerk,
  canUnlockAltar,
  countMissing,
  isCovered,
  isFull,
} from '@core/guild/altarRules';
import { describePerk } from '@core/guild/describePerk';
import type { GuildAltar, GuildDetails, GuildMember, GuildOfferings } from '@core/guild/Guild';
import { countContribution, findHeir, readGuildTier, readNextSlot } from '@core/guild/guildGrowth';
import {
  LEADER_RANK,
  readGuildPermissions,
  readMemberPermissions,
} from '@core/guild/guildPermissions';
import { isSameName } from '@core/guild/isSameName';
import type {
  GuildAltarView,
  GuildMemberActionType,
  GuildMemberRow,
  GuildOfferingsView,
  GuildSummary,
} from '@shared/views/Guild';

function toMemberRow(guild: GuildDetails, member: GuildMember, ownName: string): GuildMemberRow {
  const isSelf = isSameName(member.name, ownName);
  const can = readMemberPermissions(guild, member, isSelf);
  const actions: GuildMemberActionType[] = [];
  if (can.promote) actions.push('promote');
  if (can.demote) actions.push('demote');
  if (can.handOver) actions.push('hand-over');
  if (can.kick) actions.push('kick');

  return { ...member, isSelf, contribution: countContribution(member), actions };
}

function toAltarView(
  guild: GuildDetails,
  altar: GuildAltar,
  unlockedCount: number,
): GuildAltarView {
  const { slot, active, perkId, perkValue, rerollPrice } = altar;
  const perk = active
    ? { id: active.perkId, value: active.value }
    : { id: perkId, value: perkValue };

  return {
    slot,
    isLocked: slot >= unlockedCount,
    perk: { id: perk.id, ...describePerk(perk.id, perk.value) },
    litUntil: active?.until ?? null,
    isFull: isFull(altar),
    items: altar.items.map((item) => ({
      itemId: item.itemId,
      name: item.name,
      goal: item.goal,
      gathered: countMissing(item) === 0 ? item.goal : Math.min(item.bank, item.goal),
      isCovered: isCovered(item),
      missing: countMissing(item),
      owned: item.owned,
      rerollPrice: item.rerollPrice,
      canReroll: canRerollItem(guild, altar, item),
    })),
    rerollPrice,
    canReroll: canRerollPerk(guild, altar),
    canActivate: canActivate(guild, altar),
  };
}

function toOfferingsView(guild: GuildDetails, offerings: GuildOfferings): GuildOfferingsView {
  const { endsAt, altars, unlockedCount, unlockPrice, activationPrice } = offerings;
  const inBank = new Map(offerings.bankItems.map(({ itemId, amount }) => [itemId, amount]));
  // The bank's own `askedBy` leaves out what it holds none of.
  const askedFor = new Set(
    altars
      .filter((altar) => altar.slot < unlockedCount && !altar.active)
      .flatMap((altar) => altar.items.filter((item) => countMissing(item) > 0))
      .map(({ itemId }) => itemId),
  );

  return {
    endsAt,
    altars: altars.map((altar) => toAltarView(guild, altar, unlockedCount)),
    unlockedCount,
    unlockPrice,
    canUnlock: canUnlockAltar(guild),
    activationPrice,
    bankItems: offerings.bankItems.map(({ itemId, name, amount }) => ({
      itemId,
      name,
      amount,
      isAskedFor: askedFor.has(itemId),
    })),
    ownItems: offerings.ownItems.map(({ itemId, name, count }) => ({
      itemId,
      name,
      count,
      inBank: inBank.get(itemId) ?? 0,
      isAskedFor: askedFor.has(itemId),
    })),
  };
}

/** What the Guild screen shows of the guild, with what the character's rank lets it do. */
export function toGuildSummary(
  guild: GuildDetails,
  ownName: string,
  bonusPercent: number | null,
): GuildSummary {
  const can = readGuildPermissions(guild);
  const next = readNextSlot(guild);
  const { name, motd, points, memberCap, rankTitles, rankLevel, bankGold } = guild;

  return {
    name,
    motd,
    tier: readGuildTier(memberCap),
    points,
    memberCap,
    bonusPercent,
    rankTitles,
    rankLevel,
    isLeader: rankLevel === LEADER_RANK,
    can,
    members: guild.members.map((member) => toMemberRow(guild, member, ownName)),
    bankGold,
    nextSlot: next && {
      ...next,
      canUnlock: can.spendBank && next.gold > 0 && points >= next.points && bankGold >= next.gold,
    },
    recruitment: guild.recruitment,
    applications: guild.applications,
    offerings: guild.offerings && toOfferingsView(guild, guild.offerings),
    leaderAwaySince: guild.leaderAway?.since ?? null,
    heirName: findHeir(guild)?.name ?? null,
  };
}
