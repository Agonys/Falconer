import type { ActionBarEdit } from '@shared/views/ActionBar';

const SLOT_COUNT = 20;
const MAX_CONDITIONS = 8;
/** The game's own limit on a rule's ignored creatures, and on an id's length. */
const MAX_IGNORED = 128;
const MAX_ID_LENGTH = 64;

function isCondition(value: unknown): boolean {
  const { subject, attribute, operator, value: amount, percent, count } = Object(value);
  if (![subject, attribute, operator].every((field) => typeof field === 'string')) return false;
  if (count !== undefined && !Number.isInteger(count)) return false;

  return Number.isSafeInteger(amount) && amount >= 0 && typeof percent === 'boolean';
}

const ID_PATTERN = /^[a-z-]{1,60}$/;

function isAction(value: unknown): boolean {
  const { kind, id, friendMode, healMode } = Object(value);
  if (!['spell', 'rune', 'potion'].includes(kind)) return false;
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) return false;
  if (friendMode !== undefined && friendMode !== 'party-lowest') return false;

  return healMode === undefined || healMode === 'self';
}

function isIgnoredList(value: unknown): boolean {
  if (value === undefined) return true;

  return (
    Array.isArray(value) &&
    value.length <= MAX_IGNORED &&
    value.every((id) => typeof id === 'string' && id.length > 0 && id.length <= MAX_ID_LENGTH)
  );
}

function isChange(value: unknown): boolean {
  if (value === null) return true;

  const { action, conditions, isEnabled, excludedMonsters } = Object(value);

  return (
    typeof isEnabled === 'boolean' &&
    isAction(action) &&
    isIgnoredList(excludedMonsters) &&
    Array.isArray(conditions) &&
    conditions.length <= MAX_CONDITIONS &&
    conditions.every(isCondition)
  );
}

export function isActionBarEditRequest(
  request: unknown,
): request is { slotId: string; edit: ActionBarEdit } {
  const { slotId, edit } = Object(request);
  const { slot, actionId, change } = Object(edit);
  if (typeof slotId !== 'string') return false;
  if (actionId !== null && typeof actionId !== 'string') return false;

  return Number.isInteger(slot) && slot >= 0 && slot < SLOT_COUNT && isChange(change);
}
