import type { ActionBar, ActionBarOrder, BattleStance } from '@core/actionBar/ActionBar';
import { getActionId } from '@core/actionBar/getActionId';
import type { GameMessage } from '@core/protocol/messageTypes';

/** The bar as it was when the dragging began. */
function isSameBar(bar: ActionBar, actionIds: ActionBarOrder['actionIds']): boolean {
  if (actionIds.length !== bar.slots.length) return false;

  return bar.slots.every((rule, slot) => (rule ? getActionId(rule) : null) === actionIds[slot]);
}

/** Every rule of the bar lands in exactly one slot: none is lost or doubled. */
function isPermutation(bar: ActionBar, order: ActionBarOrder['order']): boolean {
  const moved = order.filter((from) => from !== null);
  const rules = bar.slots.filter((rule) => rule !== null);

  return (
    order.length === bar.slots.length &&
    moved.length === rules.length &&
    new Set(moved).size === moved.length &&
    moved.every((from) => Boolean(bar.slots[from]))
  );
}

/**
 * The one `import-action-bar` of "Save order", as the builder's "Save & wear" sends it, gaps
 * kept: it overwrites the set of that name, so only ever the one worn. null: nothing to send.
 */
export function createImportActionBarMessage(
  bar: ActionBar | null,
  wornSetName: string | null,
  stance: BattleStance | null,
  { setName, actionIds, order }: ActionBarOrder,
): GameMessage | null {
  if (!bar || bar.managed || !stance || !setName || setName !== wornSetName) return null;
  if (!isSameBar(bar, actionIds) || !isPermutation(bar, order)) return null;

  return {
    type: 'import-action-bar',
    name: setName,
    slots: order.map((from) => (from === null ? null : bar.slots[from])),
    stance,
    replace: true,
  };
}
