import type { GuildDetails, GuildMember } from './Guild';

/** The game's three fixed ranks; the guild only names them. */
export const MEMBER_RANK = 0;
export const VICE_LEADER_RANK = 1;
export const LEADER_RANK = 2;

/** What the character's rank lets it do in the guild. */
export interface GuildPermissions {
  invite: boolean;
  answerApplications: boolean;
  setRecruitment: boolean;
  renameRanks: boolean;
  /** The guild's history. */
  readLog: boolean;
  seeDonatedGold: boolean;
  /** Member slots, altars, rerolls and perks, all paid from the guild bank. */
  spendBank: boolean;
  claimLeadership: boolean;
}

/** What it lets the character do with one other member. */
export interface MemberPermissions {
  promote: boolean;
  demote: boolean;
  handOver: boolean;
  kick: boolean;
}

/**
 * The one place that says which rank does what, for the buttons and for what is sent. As the
 * game's own guild window has it: only what the leader sees was checked against the real game.
 */
export function readGuildPermissions(guild: GuildDetails): GuildPermissions {
  const isOfficer = guild.rankLevel >= VICE_LEADER_RANK;
  const isLeader = guild.rankLevel === LEADER_RANK;
  const { leaderAway } = guild;

  return {
    invite: isOfficer,
    answerApplications: isOfficer,
    setRecruitment: isLeader,
    renameRanks: isLeader,
    readLog: isOfficer,
    seeDonatedGold: isOfficer,
    spendBank: isLeader,
    claimLeadership: !isLeader && !!leaderAway && guild.rankLevel >= leaderAway.claimRankLevel,
  };
}

export function readMemberPermissions(
  guild: GuildDetails,
  member: GuildMember,
  isSelf: boolean,
): MemberPermissions {
  const isLeader = guild.rankLevel === LEADER_RANK;
  const isOfficer = guild.rankLevel >= VICE_LEADER_RANK;

  return {
    promote: isLeader && !isSelf && member.rankLevel === MEMBER_RANK,
    demote: isLeader && !isSelf && member.rankLevel === VICE_LEADER_RANK,
    handOver: isLeader && !isSelf,
    kick: isOfficer && !isSelf && member.rankLevel < guild.rankLevel,
  };
}
