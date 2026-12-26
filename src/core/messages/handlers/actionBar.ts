import type { ActionCondition, ActionRule, BlockedSlot } from '@core/actionBar/ActionBar';
import { defineHandler } from '@core/messages/defineHandler';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function isCondition(value: unknown): value is ActionCondition {
  if (!isRecord(value)) return false;

  const { subject, attribute, operator, percent, count } = value;
  if (!isString(subject) || !isString(attribute) || !isString(operator)) return false;
  if (count !== undefined && !isFiniteNumber(count)) return false;

  return isFiniteNumber(value.value) && typeof percent === 'boolean';
}

function isRule(value: unknown): value is ActionRule {
  if (!isRecord(value)) return false;

  const { spellId, runeId, potionId, conditions, enabled } = value;
  if (![spellId, runeId, potionId].some(isString)) return false;
  if (enabled !== undefined && typeof enabled !== 'boolean') return false;

  return Array.isArray(conditions) && conditions.every(isCondition);
}

function isBlockedSlot(value: unknown): value is BlockedSlot {
  return isRecord(value) && isFiniteNumber(value.slot) && isFiniteNumber(value.by);
}

/** The whole bar: at login and after every change. */
export const actionBarUpdate = defineHandler('action-bar-update', (message, state) => {
  const { slots, managed, blocked } = message;
  if (!Array.isArray(slots) || !slots.every((slot) => slot === null || isRule(slot))) return false;
  if (typeof managed !== 'boolean') return false;
  if (!Array.isArray(blocked) || !blocked.every(isBlockedSlot)) return false;

  state.actionBar = { slots, managed, blocked };
});

/** The saved sets' names and which one is on the bar. */
export const actionBarPresets = defineHandler('action-bar-presets', (message, state) => {
  const { names, active } = message;
  if (!Array.isArray(names) || !names.every(isString) || !isFiniteNumber(active)) return false;

  state.actionBarSets = { names, active };
});

/** The combat settings in use. Following one member is kept as following the leader, as in a set. */
export const battleSettingsUpdate = defineHandler('battle-settings-update', (message, state) => {
  if (!isRecord(message.settings)) return false;

  const { stance, movement, keepDistance, targetStrategy } = message.settings;
  if (!isString(stance) || !isString(movement) || !isString(targetStrategy)) return false;
  if (!isFiniteNumber(keepDistance)) return false;

  // Kept whole: a click sends it back with one thing changed, as the game's page does.
  state.battleSettings = { ...message.settings, stance, movement, keepDistance, targetStrategy };

  state.battleStance = {
    stance,
    movement,
    keepDistance,
    targetStrategy:
      targetStrategy === 'follow-party-member' ? 'follow-party-leader' : targetStrategy,
  };
});
