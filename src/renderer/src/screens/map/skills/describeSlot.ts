import type { ActionBarView, ActionCatalog, ActionRule } from '@shared/views/ActionBar';
import { getActionKind } from './allowedChecks';
import { describeCondition, getActionId, getActionName } from './describeRule';

export interface SlotDescription {
  name: string;
  /** One line per condition; a single line for a rule without any. */
  conditions: string[];
  isOff: boolean;
  /** The earlier slot that goes first, in words; null when none holds this one back. */
  blockedBy: string | null;
}

/** What a filled slot's tooltip says. `isMoved`: the game's `blocked` marks don't hold. */
export function describeSlot(
  bar: ActionBarView,
  slot: number,
  rule: ActionRule,
  catalog: ActionCatalog | null,
  isMoved: boolean,
): SlotDescription {
  const kind = getActionKind(rule, catalog);
  const blocker = isMoved ? undefined : bar.blocked.find((blocked) => blocked.slot === slot);
  const blockerRule = blocker ? bar.slots[blocker.by] : null;
  const blockedBy = blockerRule
    ? `${getActionName(getActionId(blockerRule), catalog)} goes first: same cooldown`
    : null;

  return {
    name: getActionName(getActionId(rule), catalog),
    conditions:
      rule.conditions.length === 0
        ? ['Fires whenever it can']
        : rule.conditions.map((condition) => describeCondition(kind, condition)),
    isOff: rule.enabled === false,
    blockedBy,
  };
}
