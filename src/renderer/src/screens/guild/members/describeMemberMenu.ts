import type { GuildClicks, GuildPrompt } from '@renderer/screens/guild/guildPrompt';
import type { GuildMemberRow, GuildSummary } from '@shared/views/Guild';

export interface MemberMenuEntry {
  label: string;
  isDanger?: boolean;
  onChoose: () => void;
}

function askHandOver({ name }: GuildMemberRow, guild: GuildSummary): GuildPrompt {
  return {
    title: 'Hand over leadership',
    hint: `${name} becomes the leader of ${guild.name}. Only ${name} can give it back.`,
    confirmLabel: `Hand over to ${name}`,
    isDanger: true,
    toAction: () => ({ type: 'hand-over', name }),
  };
}

function askKick({ name }: GuildMemberRow, guild: GuildSummary): GuildPrompt {
  return {
    title: 'Kick from guild',
    hint: `${name} leaves ${guild.name} and can only come back with an invitation.`,
    confirmLabel: `Kick ${name}`,
    isDanger: true,
    toAction: () => ({ type: 'kick', name }),
  };
}

/** What can be done with a member: what the rank allows (`actions`), and a party invitation. */
export function describeMemberMenu(
  member: GuildMemberRow,
  guild: GuildSummary,
  { send, ask }: GuildClicks,
): MemberMenuEntry[] {
  const { name, actions } = member;
  const entries: MemberMenuEntry[] = [];
  if (!member.isSelf && member.isOnline)
    entries.push({
      label: 'Invite to party',
      onChoose: () => send({ type: 'party-invite', name }),
    });

  // The three ranks are fixed: member, vice-leader, leader.
  const [memberTitle, viceLeaderTitle] = guild.rankTitles;
  if (actions.includes('promote'))
    entries.push({
      label: `Promote to ${viceLeaderTitle}`,
      onChoose: () => send({ type: 'promote', name }),
    });
  if (actions.includes('demote'))
    entries.push({
      label: `Demote to ${memberTitle}`,
      onChoose: () => send({ type: 'demote', name }),
    });
  if (actions.includes('hand-over'))
    entries.push({
      label: 'Hand over leadership…',
      onChoose: () => ask(askHandOver(member, guild)),
    });
  if (actions.includes('kick'))
    entries.push({
      label: 'Kick from guild…',
      isDanger: true,
      onChoose: () => ask(askKick(member, guild)),
    });

  return entries;
}
