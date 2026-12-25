import type { ActionCatalog, ActionChange, SavedAction } from '@shared/views/ActionBar';

/**
 * What a drop or click of a saved action asks of the slot. A friend heal or healing rune new to
 * its slot gets the game's heal target, as one picked from the list; a slot that holds the
 * action already keeps its own.
 */
export function toAppliedChange(
  { action, conditions, isEnabled, excludedMonsters }: SavedAction,
  catalog: ActionCatalog,
): ActionChange {
  return {
    action: {
      kind: action.kind,
      id: action.id,
      ...(catalog.healFriendSpellIds.includes(action.id) && { friendMode: 'party-lowest' }),
      ...(catalog.healingRuneIds.includes(action.id) && { healMode: 'self' }),
    },
    conditions,
    isEnabled,
    ...(excludedMonsters && { excludedMonsters }),
  };
}
