import type { GuildRecruitment } from './Guild';

/**
 * What one click on the Guild screen asks. One that spends the bank carries what the player saw
 * and said yes to: it isn't sent once the guild says otherwise.
 */
export type GuildAction =
  | { type: 'read-log' | 'read-chat' | 'leave' | 'disband' | 'claim-leadership' }
  | { type: 'invite' | 'party-invite' | GuildMemberActionType; name: string }
  | { type: 'answer-application'; name: string; isAccepted: boolean }
  | { type: 'rename-rank'; rankLevel: number; title: string }
  | { type: 'set-recruitment'; recruitment: GuildRecruitment }
  | { type: 'say'; text: string }
  | { type: 'deposit-gold'; amount: number }
  | { type: 'deposit-item'; itemId: number; amount: number }
  | { type: 'unlock-slot' | 'unlock-altar'; gold: number }
  | { type: 'reroll-perk'; slot: number; gold: number }
  | { type: 'reroll-item'; slot: number; index: number; itemId: number; gold: number }
  | { type: 'activate-altar'; slot: number; perkId: string; itemIds: number[]; gold: number };

export type GuildMemberActionType = 'promote' | 'demote' | 'hand-over' | 'kick';
