import { checkKeyChord } from '@shared/keyboard/checkKeyChord';
import type { KeyChord } from '@shared/keyboard/KeyChord';
import { matchesChord } from '@shared/keyboard/matchesChord';
import { SHORTCUTS, type ShortcutId } from '@shared/keyboard/shortcuts';

/** What each shortcut is bound to (Settings → Keyboard); null: to nothing. */
export type KeyboardBindings = Record<ShortcutId, KeyChord | null>;

function plain(code: string): KeyChord {
  return { code, control: false, alt: false, shift: false, meta: false };
}

function ctrl(code: string): KeyChord {
  return { ...plain(code), control: true };
}

export const DEFAULT_KEY_BINDINGS: KeyboardBindings = {
  'focus-tile-1': plain('F1'),
  'focus-tile-2': plain('F2'),
  'focus-tile-3': plain('F3'),
  'focus-tile-4': plain('F4'),
  'next-character': ctrl('Tab'),
  'previous-character': { ...ctrl('Tab'), shift: true },
  'full-size-1': ctrl('Digit1'),
  'full-size-2': ctrl('Digit2'),
  'full-size-3': ctrl('Digit3'),
  'full-size-4': ctrl('Digit4'),
  'back-to-layout': ctrl('Backquote'),
  'back-to-layout-other': ctrl('Digit0'),
  reload: ctrl('KeyR'),
  'hunt-search': ctrl('KeyF'),
  'map-follow': plain('Space'),
};

function isKeyChord(id: ShortcutId, value: unknown): value is KeyChord {
  const chord = Object(value) as Record<string, unknown>;
  const modifiers = [chord.control, chord.alt, chord.shift, chord.meta];
  if (typeof chord.code !== 'string') return false;
  if (modifiers.some((modifier) => typeof modifier !== 'boolean')) return false;

  return checkKeyChord(id, chord as unknown as KeyChord) === null;
}

/** The other shortcut already on these keys, if any. */
export function findBoundShortcut(
  bindings: KeyboardBindings,
  chord: KeyChord,
  except: ShortcutId,
): ShortcutId | null {
  const taken = SHORTCUTS.find(({ id }) => id !== except && matchesChord(bindings[id], chord));

  return taken?.id ?? null;
}

/** Complete, every chord allowed, and no two on the same keys. */
export function isKeyboardBindings(value: unknown): value is KeyboardBindings {
  if (typeof value !== 'object' || value === null) return false;

  const bindings = value as KeyboardBindings;

  return SHORTCUTS.every(({ id }) => {
    const chord = bindings[id];
    if (chord === null) return true;

    return isKeyChord(id, chord) && findBoundShortcut(bindings, chord, id) === null;
  });
}

/**
 * The stored choices that are allowed and not taken twice; then each other shortcut's default,
 * or nothing when a stored choice already has those keys.
 */
export function sanitizeKeyboardBindings(stored: unknown): KeyboardBindings {
  const values = Object(stored) as Record<string, unknown>;
  const bindings = Object.fromEntries(SHORTCUTS.map(({ id }) => [id, null])) as KeyboardBindings;
  const unset: ShortcutId[] = [];
  for (const { id } of SHORTCUTS) {
    const value = values[id];
    if (value === null) continue;

    if (isKeyChord(id, value) && !findBoundShortcut(bindings, value, id)) {
      const { code, control, alt, shift, meta } = value;
      bindings[id] = { code, control, alt, shift, meta };
    } else {
      unset.push(id);
    }
  }
  for (const id of unset) {
    const fallback = DEFAULT_KEY_BINDINGS[id];
    if (fallback && !findBoundShortcut(bindings, fallback, id)) bindings[id] = fallback;
  }

  return bindings;
}
