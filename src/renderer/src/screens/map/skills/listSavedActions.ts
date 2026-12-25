import { isActionLocked } from '@shared/actionBar/isActionLocked';
import type { ActionPlayer, CatalogAction, SavedAction } from '@shared/views/ActionBar';

export interface ListedSavedAction {
  saved: SavedAction;
  /** null: the game's list doesn't have it. */
  action: CatalogAction | null;
  /** It can't be put on the bar. */
  isLocked: boolean;
}

/** Whether this character can put the saved action on the bar. */
export function canApplySavedAction(
  saved: SavedAction,
  actions: CatalogAction[],
  player: ActionPlayer,
): boolean {
  const action = actions.find(({ id }) => id === saved.action.id);

  return action !== undefined && !isActionLocked(action, player);
}

/**
 * The Saved tab, as the other tabs: other vocations' actions hidden, by level, then magic level,
 * then name (variants of one action as they were saved), what can't be applied last. One the
 * game's list doesn't have is kept in sight, so it can be removed.
 */
export function listSavedActions(
  saved: SavedAction[],
  actions: CatalogAction[],
  player: ActionPlayer,
  search: string,
): ListedSavedAction[] {
  const wanted = search.trim().toLowerCase();

  return saved
    .map((entry) => {
      const action = actions.find(({ id }) => id === entry.action.id) ?? null;
      const isLocked = !canApplySavedAction(entry, actions, player);

      return { saved: entry, action, isLocked };
    })
    .filter(
      ({ action }) =>
        !action?.vocations ||
        player.vocation === null ||
        action.vocations.includes(player.vocation),
    )
    .filter(({ saved, action }) => (action?.name ?? saved.action.id).toLowerCase().includes(wanted))
    .sort(
      (a, b) =>
        Number(a.isLocked) - Number(b.isLocked) ||
        (a.action?.level ?? 0) - (b.action?.level ?? 0) ||
        (a.action?.magicLevel ?? 0) - (b.action?.magicLevel ?? 0) ||
        (a.action?.name ?? a.saved.action.id).localeCompare(b.action?.name ?? b.saved.action.id),
    );
}
