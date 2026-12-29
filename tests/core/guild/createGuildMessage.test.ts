import { createGuildMessage } from '@core/guild/createGuildMessage';
import type { GuildAction } from '@core/guild/GuildAction';
import { describe, expect, it } from 'vitest';
import { createGuild } from './guildInfo';

const RECRUITMENT = {
  isOpen: true,
  minLevel: 50,
  vocations: ['druid'],
  note: 'hi',
  isAutoAccepting: false,
};

const OWN_NAMES = ['Cedar', 'Briar', 'Aster'];
/** A bank that can pay for anything here: only the check under test refuses. */
const RICH = { bank: { gold: 200_000_000, items: [] } };

/** What the character of a rank sends for a click. */
function send(action: GuildAction, rankLevel = 2, changes: Record<string, unknown> = {}) {
  const guild = createGuild({ yourRankLevel: rankLevel, ...changes });

  return createGuildMessage(guild, OWN_NAMES[rankLevel] ?? '', action);
}

const ACTIVATE: GuildAction = {
  type: 'activate-altar',
  slot: 0,
  perkId: 'siphon',
  itemIds: [100, 101],
  gold: 3_600_000,
};
const REROLL_ITEM: GuildAction = {
  type: 'reroll-item',
  slot: 0,
  index: 1,
  itemId: 101,
  gold: 0,
};

describe('a click on the Guild screen', () => {
  it('sends the message the game’s own window sends', () => {
    expect(send({ type: 'invite', name: ' Dahlia ' })).toEqual({
      type: 'guild-invite',
      name: 'Dahlia',
    });
    expect(send({ type: 'promote', name: 'Cedar' })).toEqual({
      type: 'guild-set-rank',
      name: 'Cedar',
      rankLevel: 1,
    });
    expect(send({ type: 'hand-over', name: 'Cedar' })).toMatchObject({ rankLevel: 2 });
    expect(send({ type: 'kick', name: 'Briar' })).toEqual({ type: 'guild-kick', name: 'Briar' });
    expect(send({ type: 'say', text: ' hi ' })).toEqual({
      type: 'say',
      channel: 'guild',
      text: 'hi',
    });
    expect(send({ type: 'set-recruitment', recruitment: RECRUITMENT })).toEqual({
      type: 'guild-set-recruitment',
      recruitment: {
        open: true,
        minLevel: 50,
        vocations: ['druid'],
        note: 'hi',
        autoAccept: false,
      },
    });
    expect(send({ type: 'unlock-slot', gold: 1_250_000 })).toEqual({
      type: 'guild-slot-fund',
      amount: 1_250_000,
    });
    expect(send(REROLL_ITEM)).toEqual({ type: 'guild-items-reroll', slot: 0, index: 1 });
    expect(send(ACTIVATE)).toEqual({ type: 'guild-altar-commit', slot: 0 });
  });

  it('sends nothing the rank doesn’t allow', () => {
    const leaderOnly: GuildAction[] = [
      { type: 'promote', name: 'Cedar' },
      { type: 'hand-over', name: 'Cedar' },
      { type: 'rename-rank', rankLevel: 0, title: 'New' },
      { type: 'set-recruitment', recruitment: RECRUITMENT },
      { type: 'unlock-slot', gold: 1_250_000 },
      { type: 'reroll-perk', slot: 0, gold: 200 },
      REROLL_ITEM,
      ACTIVATE,
    ];
    for (const action of leaderOnly) {
      expect(send(action), action.type).not.toBeNull();
      expect(send(action, 1), action.type).toBeNull();
    }

    const officersOnly: GuildAction[] = [
      { type: 'invite', name: 'Dahlia' },
      { type: 'answer-application', name: 'Dahlia', isAccepted: true },
      { type: 'read-log' },
    ];
    for (const action of officersOnly) {
      expect(send(action, 1), action.type).not.toBeNull();
      expect(send(action, 0), action.type).toBeNull();
    }
  });

  it('kicks only a lower rank, and never the character itself', () => {
    expect(send({ type: 'kick', name: 'Cedar' }, 1)).not.toBeNull();
    expect(send({ type: 'kick', name: 'Aster' }, 1)).toBeNull();
    expect(send({ type: 'kick', name: 'Briar' }, 1)).toBeNull();
    expect(send({ type: 'hand-over', name: 'Aster' })).toBeNull();
  });

  it('unlocks an altar at the price asked', () => {
    expect(send({ type: 'unlock-altar', gold: 100_000_000 }, 2, RICH)).toEqual({
      type: 'guild-altar-unlock',
    });
  });

  it('spends nothing once the price or the product isn’t what was agreed to', () => {
    const refused: GuildAction[] = [
      { type: 'unlock-slot', gold: 1_000_000 },
      { type: 'unlock-altar', gold: 1 },
      { type: 'reroll-perk', slot: 0, gold: 0 },
      { ...REROLL_ITEM, itemId: 100 },
      { ...ACTIVATE, itemIds: [100, 102] },
      { ...ACTIVATE, perkId: 'another' },
      { ...ACTIVATE, gold: 1 },
    ];
    for (const action of refused) expect(send(action, 2, RICH), action.type).toBeNull();
  });

  it('spends nothing the bank doesn’t hold', () => {
    const bank = { gold: 100, items: [] };
    expect(send({ type: 'unlock-slot', gold: 1_250_000 }, 2, { bank })).toBeNull();
    expect(send({ type: 'reroll-perk', slot: 0, gold: 200 }, 2, { bank })).toBeNull();
    expect(send({ type: 'unlock-altar', gold: 100_000_000 }, 2, { bank })).toBeNull();
    expect(send(ACTIVATE, 2, { bank })).toBeNull();
  });

  it('deposits what is held, whatever the rank', () => {
    expect(send({ type: 'deposit-gold', amount: 5 }, 0)).toEqual({
      type: 'guild-bank-deposit-gold',
      amount: 5,
    });
    expect(send({ type: 'deposit-item', itemId: 100, amount: 20 }, 0)).toEqual({
      type: 'guild-bank-deposit-items',
      itemId: 100,
      amount: 20,
    });
    expect(send({ type: 'deposit-item', itemId: 100, amount: 21 }, 0)).toBeNull();
    expect(send({ type: 'deposit-gold', amount: 0 }, 0)).toBeNull();
  });

  it('disbands only for a leader alone in the guild, who can’t just leave', () => {
    expect(send({ type: 'leave' })).toEqual({ type: 'guild-leave' });
    expect(send({ type: 'disband' })).toBeNull();
    expect(send({ type: 'disband' }, 0)).toBeNull();

    const members = createGuild().members.slice(0, 1);
    const alone = { ...createGuild(), members };
    expect(createGuildMessage(alone, 'Aster', { type: 'disband' })).toEqual({
      type: 'guild-disband',
    });
    expect(createGuildMessage(alone, 'Aster', { type: 'leave' })).toBeNull();
  });

  it('claims the lead only while the game offers it to this rank', () => {
    const away = { leaderAwaySinceMs: 1, leaderClaimRank: 1 };
    expect(send({ type: 'claim-leadership' }, 1)).toBeNull();
    expect(send({ type: 'claim-leadership' }, 0, away)).toBeNull();
    expect(send({ type: 'claim-leadership' }, 1, away)).toEqual({
      type: 'guild-claim-leadership',
    });
  });
});
