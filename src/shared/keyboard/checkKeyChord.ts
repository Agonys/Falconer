import type { KeyChord } from './KeyChord';
import type { ShortcutId } from './shortcuts';

const MODIFIER_CODES = /^(Control|Alt|Shift|Meta|OS)(Left|Right)?$|^(AltGraph|CapsLock|NumLock)$/;
const FUNCTION_KEY = /^F([1-9]|1\d|2[0-4])$/;
/** Esc, Enter and F12 keep their own jobs. */
const FIXED_CODES = ['Escape', 'Enter', 'NumpadEnter', 'F12'];
/** Ctrl with these selects, copies, pastes and undoes in a text field. */
const EDIT_LETTERS = ['a', 'c', 'v', 'x', 'y', 'z'];
/** Ctrl with these jumps and deletes by words in a text field. */
const EDIT_CODES = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'Backspace',
  'Delete',
  'Insert',
];
/** The only one read by the window alone, and never while a text field has the keyboard. */
const PLAIN_KEY_SHORTCUT: ShortcutId = 'map-follow';

function isTextEditing(chord: KeyChord, typed: string): boolean {
  if (EDIT_CODES.includes(chord.code)) return true;

  const codeLetter = chord.code.replace(/^Key/, '').toLowerCase();

  return EDIT_LETTERS.includes(codeLetter) || EDIT_LETTERS.includes(typed.toLowerCase());
}

/**
 * Why this chord can't be bound to the shortcut, in words for the player; null if it can.
 * `typed` is what the key types (`KeyboardEvent.key`), where known: on another layout than QWERTY
 * Ctrl+C is on another physical key.
 */
export function checkKeyChord(id: ShortcutId, chord: KeyChord, typed = ''): string | null {
  const { code, control, alt, meta } = chord;
  if (!code || MODIFIER_CODES.test(code)) return 'Press a key together with the modifiers.';
  // Tab alone or with Shift moves between fields and buttons.
  const isFieldTab = code === 'Tab' && !control;
  if (FIXED_CODES.includes(code) || isFieldTab) {
    return 'Esc, Enter and F12 can’t be bound, and Tab only with Ctrl.';
  }
  if (meta) return 'The Super / Windows key belongs to the system.';
  if (alt && (code === 'F4' || code === 'Space')) return 'The system uses that one.';
  if (FUNCTION_KEY.test(code)) return null;
  // AltGr arrives as Ctrl+Alt on Windows, and types characters.
  if (control && alt) return 'Ctrl+Alt is AltGr on many keyboards: it types characters.';
  if (control && isTextEditing(chord, typed)) return 'Text fields use that one for editing.';
  if (control || alt || id === PLAIN_KEY_SHORTCUT) return null;

  return 'It would swallow typing: add Ctrl or Alt, or use an F key.';
}
