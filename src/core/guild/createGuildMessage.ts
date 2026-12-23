import type { GameMessage } from '@core/protocol/messageTypes';
import { canActivate, canRerollItem, canRerollPerk, canUnlockAltar } from './altarRules';
import type { GuildAltar, GuildDetails } from './Guild';
import type { GuildAction, GuildMemberActionType } from './GuildAction';
import { findHeir, readNextSlot } from './guildGrowth';
import {
  LEADER_RANK,
  MEMBER_RANK,
  readGuildPermissions,
  readMemberPermissions,
  VICE_LEADER_RANK,
} from './guildPermissions';
import { isSameName } from './isSameName';

export const CHAT_MAX_LENGTH = 160;

type AltarAction = Extract<GuildAction, { type: 'reroll-perk' | 'reroll-item' | 'activate-altar' }>;

function createMemberMessage(
  guild: GuildDetails,
  ownName: string,
  type: GuildMemberActionType,
  name: string,
): GameMessage | null {
  const member = guild.members.find((candidate) => candidate.name === name);
  if (!member) return null;

  const can = readMemberPermissions(guild, member, isSameName(name, ownName));
  switch (type) {
    case 'promote':
      return can.promote ? { type: 'guild-set-rank', name, rankLevel: VICE_LEADER_RANK } : null;
    case 'demote':
      return can.demote ? { type: 'guild-set-rank', name, rankLevel: MEMBER_RANK } : null;
    case 'hand-over':
      return can.handOver ? { type: 'guild-set-rank', name, rankLevel: LEADER_RANK } : null;
    case 'kick':
      return can.kick ? { type: 'guild-kick', name } : null;
  }
}

function isAskingFor(altar: GuildAltar, itemIds: number[]): boolean {
  return (
    altar.items.length === itemIds.length &&
    altar.items.every(({ itemId }, index) => itemId === itemIds[index])
  );
}

function createAltarMessage(guild: GuildDetails, action: AltarAction): GameMessage | null {
  const { slot, gold } = action;
  const altar = guild.offerings?.altars.find((candidate) => candidate.slot === slot);
  if (!altar) return null;

  switch (action.type) {
    case 'reroll-perk': {
      const isAsSeen = altar.rerollPrice === gold;

      return isAsSeen && canRerollPerk(guild, altar) ? { type: 'guild-perk-reroll', slot } : null;
    }
    case 'reroll-item': {
      const { index, itemId } = action;
      const item = altar.items[index];
      if (item?.itemId !== itemId || item.rerollPrice !== gold) return null;

      return canRerollItem(guild, altar, item) ? { type: 'guild-items-reroll', slot, index } : null;
    }
    case 'activate-altar': {
      const isAsSeen =
        altar.perkId === action.perkId &&
        guild.offerings?.activationPrice === gold &&
        isAskingFor(altar, action.itemIds);

      return isAsSeen && canActivate(guild, altar) ? { type: 'guild-altar-commit', slot } : null;
    }
  }
}

function createSlotMessage(guild: GuildDetails, gold: number): GameMessage | null {
  const next = readNextSlot(guild);
  if (!next || next.gold !== gold || gold < 1) return null;
  if (guild.points < next.points || guild.bankGold < gold) return null;

  return readGuildPermissions(guild).spendBank ? { type: 'guild-slot-fund', amount: gold } : null;
}

/** The leader alone in the guild disbands it; everyone else leaves. */
function createLeaveMessage(guild: GuildDetails, type: 'leave' | 'disband'): GameMessage | null {
  const isAlone = guild.rankLevel === LEADER_RANK && !findHeir(guild);
  if (isAlone !== (type === 'disband')) return null;

  return { type: isAlone ? 'guild-disband' : 'guild-leave' };
}

function createItemDeposit(
  guild: GuildDetails,
  itemId: number,
  amount: number,
): GameMessage | null {
  const owned = guild.offerings?.ownItems.find((item) => item.itemId === itemId)?.count ?? 0;
  if (!Number.isInteger(amount) || amount < 1 || amount > owned) return null;

  return { type: 'guild-bank-deposit-items', itemId, amount };
}

/**
 * The one message a click sends, as the game's own window writes it. null: the character's rank
 * doesn't allow it, or the guild isn't as it was clicked any more.
 */
export function createGuildMessage(
  guild: GuildDetails,
  ownName: string,
  action: GuildAction,
): GameMessage | null {
  const can = readGuildPermissions(guild);
  switch (action.type) {
    case 'read-log':
      return can.readLog ? { type: 'guild-log-request' } : null;
    case 'read-chat':
      return { type: 'guild-chat-history-request' };
    case 'say': {
      const text = action.text.trim().slice(0, CHAT_MAX_LENGTH);

      return text ? { type: 'say', channel: 'guild', text } : null;
    }
    case 'invite': {
      const name = action.name.trim();
      const hasRoom = guild.members.length < guild.memberCap;

      return name && can.invite && hasRoom ? { type: 'guild-invite', name } : null;
    }
    case 'party-invite':
      return { type: 'party-invite-name', name: action.name };
    case 'promote':
    case 'demote':
    case 'hand-over':
    case 'kick':
      return createMemberMessage(guild, ownName, action.type, action.name);
    case 'answer-application': {
      const { name, isAccepted } = action;
      if (!can.answerApplications) return null;

      return { type: 'guild-application-respond', name, accept: isAccepted };
    }
    case 'rename-rank': {
      const title = action.title.trim();
      const { rankLevel } = action;
      if (!title || !can.renameRanks || !(rankLevel in guild.rankTitles)) return null;

      return { type: 'guild-rename-rank', rankLevel, title };
    }
    case 'set-recruitment': {
      if (!can.setRecruitment) return null;

      const { isOpen, minLevel, vocations, note, isAutoAccepting } = action.recruitment;

      return {
        type: 'guild-set-recruitment',
        recruitment: { open: isOpen, minLevel, vocations, note, autoAccept: isAutoAccepting },
      };
    }
    case 'deposit-gold': {
      const { amount } = action;

      return Number.isSafeInteger(amount) && amount >= 1
        ? { type: 'guild-bank-deposit-gold', amount }
        : null;
    }
    case 'deposit-item':
      return createItemDeposit(guild, action.itemId, action.amount);
    case 'unlock-slot':
      return createSlotMessage(guild, action.gold);
    case 'unlock-altar': {
      const isAsSeen = guild.offerings?.unlockPrice === action.gold;

      return isAsSeen && canUnlockAltar(guild) ? { type: 'guild-altar-unlock' } : null;
    }
    case 'reroll-perk':
    case 'reroll-item':
    case 'activate-altar':
      return createAltarMessage(guild, action);
    case 'claim-leadership':
      return can.claimLeadership ? { type: 'guild-claim-leadership' } : null;
    case 'leave':
    case 'disband':
      return createLeaveMessage(guild, action.type);
  }
}
