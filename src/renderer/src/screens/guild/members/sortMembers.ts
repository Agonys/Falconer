import type { GuildMemberRow } from '@shared/views/Guild';

/** By rank, then by what they gave the guild, as the game lists them. */
export function sortMembers(members: GuildMemberRow[]): GuildMemberRow[] {
  return members.toSorted(
    (one, other) =>
      other.rankLevel - one.rankLevel ||
      other.contribution - one.contribution ||
      (other.level ?? 0) - (one.level ?? 0) ||
      one.name.localeCompare(other.name),
  );
}
