import type { KeyPress } from '@shared/keyboard/KeyChord';
import { matchesChord } from '@shared/keyboard/matchesChord';
import type { KeyboardBindings } from '@shared/settings/keyboardBindings';

/** The keys the window acts on wherever the keyboard is (docs/layout.md, "Keys"). */
export type ShellShortcut =
  | { action: 'focus-tile'; tileIndex: number }
  | { action: 'full-size'; tileIndex: number }
  | { action: 'cycle-character'; step: 1 | -1 }
  | { action: 'back-to-layout' }
  | { action: 'reload' };

const TILE_IDS = ['focus-tile-1', 'focus-tile-2', 'focus-tile-3', 'focus-tile-4'] as const;
const FULL_SIZE_IDS = ['full-size-1', 'full-size-2', 'full-size-3', 'full-size-4'] as const;
const BACK_IDS = ['back-to-layout', 'back-to-layout-other'] as const;

/** A key that types `` ` `` counts for a binding on it, wherever the layout puts it. */
function typesBackquote({ key, ...press }: KeyPress, bindings: KeyboardBindings): boolean {
  if (key !== '`') return false;

  return BACK_IDS.some((id) => matchesChord(bindings[id], { ...press, code: 'Backquote' }));
}

export function readShellShortcut(
  press: KeyPress,
  bindings: KeyboardBindings,
): ShellShortcut | null {
  const isPressed = (id: keyof KeyboardBindings): boolean => matchesChord(bindings[id], press);
  const tileIndex = TILE_IDS.findIndex(isPressed);
  if (tileIndex >= 0) return { action: 'focus-tile', tileIndex };

  const fullSizeIndex = FULL_SIZE_IDS.findIndex(isPressed);
  if (fullSizeIndex >= 0) return { action: 'full-size', tileIndex: fullSizeIndex };

  if (isPressed('next-character')) return { action: 'cycle-character', step: 1 };
  if (isPressed('previous-character')) return { action: 'cycle-character', step: -1 };
  if (BACK_IDS.some(isPressed)) return { action: 'back-to-layout' };
  if (isPressed('reload')) return { action: 'reload' };

  return typesBackquote(press, bindings) ? { action: 'back-to-layout' } : null;
}
