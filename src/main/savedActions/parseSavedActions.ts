import type { SavedAction } from '@shared/views/ActionBar';
import { isActionChange } from './isActionChange';

function isSavedAction(value: unknown): value is SavedAction {
  return typeof Object(value).key === 'string' && isActionChange(value);
}

/** `saved-actions.json`; entries that aren't an action are left out. null: not the file. */
export function parseSavedActions(stored: unknown): SavedAction[] | null {
  return Array.isArray(stored) ? stored.filter(isSavedAction) : null;
}
