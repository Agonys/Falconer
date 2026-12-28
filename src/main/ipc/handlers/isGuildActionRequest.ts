import type { GuildAction } from '@shared/views/Guild';
import { isSlotId } from '@shared/workspace/isSlotId';

const MAX_NAME_LENGTH = 40;
/** The game's own limits are shorter; past this a text isn't one the screen lets type. */
const MAX_TEXT_LENGTH = 200;
const MAX_VOCATIONS = 10;

function isName(value: unknown): boolean {
  return typeof value === 'string' && value.trim() !== '' && value.length <= MAX_NAME_LENGTH;
}

function isText(value: unknown): boolean {
  return typeof value === 'string' && value.length <= MAX_TEXT_LENGTH;
}

function isCount(value: unknown): boolean {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function isRecruitment(value: unknown): boolean {
  const { isOpen, isAutoAccepting, minLevel, note, vocations } = Object(value);
  if (typeof isOpen !== 'boolean' || typeof isAutoAccepting !== 'boolean') return false;
  if (!isCount(minLevel) || minLevel < 1 || !isText(note)) return false;

  return Array.isArray(vocations) && vocations.length <= MAX_VOCATIONS && vocations.every(isName);
}

function isItemIdList(value: unknown): boolean {
  return Array.isArray(value) && value.every(isCount);
}

type Check = (value: unknown) => boolean;

/** What each action must carry besides its type. */
const ACTION_FIELDS: Record<GuildAction['type'], Record<string, Check>> = {
  'read-log': {},
  'read-chat': {},
  leave: {},
  disband: {},
  'claim-leadership': {},
  invite: { name: isName },
  'party-invite': { name: isName },
  promote: { name: isName },
  demote: { name: isName },
  'hand-over': { name: isName },
  kick: { name: isName },
  'answer-application': { name: isName, isAccepted: (value) => typeof value === 'boolean' },
  'rename-rank': { rankLevel: isCount, title: isText },
  'set-recruitment': { recruitment: isRecruitment },
  say: { text: isText },
  'deposit-gold': { amount: isCount },
  'deposit-item': { itemId: isCount, amount: isCount },
  'unlock-slot': { gold: isCount },
  'unlock-altar': { gold: isCount },
  'reroll-perk': { slot: isCount, gold: isCount },
  'reroll-item': { slot: isCount, index: isCount, itemId: isCount, gold: isCount },
  'activate-altar': { slot: isCount, perkId: isName, itemIds: isItemIdList, gold: isCount },
};

export function isGuildActionRequest(
  request: unknown,
): request is { slotId: string; action: GuildAction } {
  const { slotId, action: given } = Object(request) as { slotId?: unknown; action?: unknown };
  const action = Object(given) as Record<string, unknown>;
  const { type } = action;
  if (!isSlotId(slotId) || typeof type !== 'string') return false;
  if (!Object.hasOwn(ACTION_FIELDS, type)) return false;

  const fields = ACTION_FIELDS[type as GuildAction['type']];

  return Object.entries(fields).every(([field, isValid]) => isValid(action[field]));
}
