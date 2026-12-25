import type { ActionBar, ActionSetClick, ActionSets } from '@core/actionBar/ActionBar';
import type { GameMessage } from '@core/protocol/messageTypes';

/** The game's own limits (docs/skill-configurator.md). */
const MAX_SETS = 20;
const MAX_NAME_LENGTH = 24;

function isNewName(name: string, names: string[]): boolean {
  const wanted = name.toLowerCase();

  return (
    name.length > 0 &&
    name.length <= MAX_NAME_LENGTH &&
    names.length < MAX_SETS &&
    !names.some((other) => other.toLowerCase() === wanted)
  );
}

/**
 * The one message of a click on an action set. null: nothing to send (the game keeps the bar
 * itself, or the sets are no longer as they were when clicked). A name already taken is never
 * saved under: nothing says what the server would do with that set.
 */
export function createActionSetMessage(
  bar: ActionBar | null,
  sets: ActionSets | null,
  click: ActionSetClick,
): GameMessage | null {
  if (!bar || bar.managed || !sets) return null;

  const { names, active } = sets;
  switch (click.kind) {
    case 'switch':
      if (click.index === active || names[click.index] !== click.name) return null;

      return { type: 'select-action-bar-preset', index: click.index };
    case 'save': {
      const name = click.name.trim();

      return isNewName(name, names) ? { type: 'save-action-bar-preset', name } : null;
    }
    case 'delete':
      // As the game offers it: the set worn only, and never the first one.
      if (click.index !== active || click.index === 0 || names[click.index] !== click.name) {
        return null;
      }

      return { type: 'delete-action-bar-preset', index: click.index };
    case 'clear':
      if (names[active] !== click.name || bar.slots.every((rule) => rule === null)) return null;

      return { type: 'clear-action-bar' };
  }
}
