import type { SocialAction } from '@shared/views/Social';
import { isSlotId } from '@shared/workspace/isSlotId';

const MAX_NAME_LENGTH = 40;

/** What each action must carry besides its type. */
const ACTION_FIELDS: Record<SocialAction['type'], 'name' | 'targetId' | 'isOn' | null> = {
  'friend-add': 'name',
  'friend-remove': 'name',
  'ignore-add': 'name',
  'ignore-remove': 'name',
  'party-invite': 'name',
  'party-leave': null,
  'party-share-costs': null,
  'party-stop-costs': null,
  'party-follow-leader': 'isOn',
  'party-promote': 'targetId',
  'party-kick': 'targetId',
};

function isFieldValid(action: Record<string, unknown>, field: string | null): boolean {
  if (field === 'name')
    return typeof action.name === 'string' && action.name.length <= MAX_NAME_LENGTH;
  if (field === 'targetId') return Number.isInteger(action.targetId);
  if (field === 'isOn') return typeof action.isOn === 'boolean';

  return true;
}

export function isSocialActionRequest(
  request: unknown,
): request is { slotId: string; action: SocialAction } {
  const { slotId, action: given } = Object(request) as { slotId?: unknown; action?: unknown };
  const action = Object(given) as Record<string, unknown>;
  const { type } = action;
  if (!isSlotId(slotId) || typeof type !== 'string') return false;

  return (
    Object.hasOwn(ACTION_FIELDS, type) &&
    isFieldValid(action, ACTION_FIELDS[type as SocialAction['type']])
  );
}
