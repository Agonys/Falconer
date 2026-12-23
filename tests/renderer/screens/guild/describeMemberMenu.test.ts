import type { GuildPrompt } from '@renderer/screens/guild/guildPrompt';
import { describeMemberMenu } from '@renderer/screens/guild/members/describeMemberMenu';
import type { GuildAction, GuildMemberRow, GuildSummary } from '@shared/views/Guild';
import { describe, expect, it } from 'vitest';

const GUILD = { name: 'Test Guild', rankTitles: ['Recruit', 'Officer', 'Boss'] } as GuildSummary;
const MEMBER = {
  name: 'Cedar',
  isSelf: false,
  isOnline: true,
  actions: ['promote', 'hand-over', 'kick'],
} as unknown as GuildMemberRow;

describe('a guild member’s menu', () => {
  it('sends a promotion at once and asks before a kick or handing over', () => {
    const sent: GuildAction[] = [];
    const asked: GuildPrompt[] = [];
    const clicks = {
      send: (action: GuildAction) => sent.push(action),
      ask: (prompt: GuildPrompt) => asked.push(prompt),
    };
    const entries = describeMemberMenu(MEMBER, GUILD, clicks);
    expect(entries.map(({ label }) => label)).toEqual([
      'Invite to party',
      'Promote to Officer',
      'Hand over leadership…',
      'Kick from guild…',
    ]);

    for (const { onChoose } of entries.slice(1)) onChoose();
    expect(sent).toEqual([{ type: 'promote', name: 'Cedar' }]);
    expect(asked.map(({ toAction }) => toAction(''))).toEqual([
      { type: 'hand-over', name: 'Cedar' },
      { type: 'kick', name: 'Cedar' },
    ]);
  });

  it('is empty for the character itself', () => {
    const own = { ...MEMBER, isSelf: true, actions: [] };

    expect(describeMemberMenu(own, GUILD, { send: () => {}, ask: () => {} })).toEqual([]);
  });
});
