import type { ActionBar, ActionBarEdit, ActionRule, PickedAction } from '@core/actionBar/ActionBar';
import { getActionId } from '@core/actionBar/getActionId';
import type { GameMessage } from '@core/protocol/messageTypes';

/** A rule for an action newly put in a slot: nothing of the one it replaces stays. */
function createRule({ kind, id, friendMode, healMode }: PickedAction): ActionRule {
  return {
    [`${kind}Id`]: id,
    conditions: [],
    ...(friendMode && { friendMode }),
    ...(healMode && { healMode }),
  };
}

/**
 * The one `set-action-slot` of a click in the skill window. The action the slot already has
 * keeps its rule as the server last said it, with only the conditions, on/off and ignored
 * creatures changed.
 * null: nothing to send (the game keeps the bar itself, or the slot no longer holds what was
 * clicked).
 */
export function createActionBarMessage(
  bar: ActionBar | null,
  { slot, actionId, change }: ActionBarEdit,
): GameMessage | null {
  if (!bar || bar.managed || slot >= bar.slots.length) return null;

  const current = bar.slots[slot];
  if ((current ? getActionId(current) : null) !== actionId) return null;
  if (!change) return current ? { type: 'set-action-slot', slot, rule: null } : null;

  const { action, conditions, isEnabled, excludedMonsters } = change;
  const base = current && getActionId(current) === action.id ? current : createRule(action);
  const { enabled: _wasEnabled, ...kept } = base;
  if (excludedMonsters) delete kept.excludedMonsters;

  return {
    type: 'set-action-slot',
    slot,
    rule: {
      ...kept,
      conditions,
      ...(excludedMonsters?.length && { excludedMonsters }),
      ...(!isEnabled && { enabled: false }),
    },
  };
}
