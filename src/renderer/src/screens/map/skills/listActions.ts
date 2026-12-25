import { isActionLocked } from '@shared/actionBar/isActionLocked';
import type { ActionIdKind, ActionPlayer, CatalogAction } from '@shared/views/ActionBar';

export interface ListedAction {
  action: CatalogAction;
  isLocked: boolean;
}

/**
 * One tab of the list, as the game orders it: the vocation's own, by level, then magic level,
 * then name; what can't be used yet comes last.
 */
export function listActions(
  actions: CatalogAction[],
  kind: ActionIdKind,
  player: ActionPlayer,
  search: string,
): ListedAction[] {
  const wanted = search.trim().toLowerCase();

  return actions
    .filter((action) => action.kind === kind)
    .filter(
      ({ vocations }) =>
        !vocations || player.vocation === null || vocations.includes(player.vocation),
    )
    .filter(({ name }) => name.toLowerCase().includes(wanted))
    .sort(
      (a, b) =>
        (a.level ?? 0) - (b.level ?? 0) ||
        (a.magicLevel ?? 0) - (b.magicLevel ?? 0) ||
        a.name.localeCompare(b.name),
    )
    .map((action) => ({ action, isLocked: isActionLocked(action, player) }))
    .sort((a, b) => Number(a.isLocked) - Number(b.isLocked));
}
