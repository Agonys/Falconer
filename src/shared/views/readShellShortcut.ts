/** The keys the window acts on wherever the keyboard is (docs/layout.md, "Keys"). */
export type ShellShortcut =
  | { action: 'focus-tile'; tileIndex: number }
  | { action: 'full-size'; tileIndex: number }
  | { action: 'back-to-layout' }
  | { action: 'reload' };

/** A key press, as both a DOM `KeyboardEvent` and Electron's `before-input-event` give it. */
export interface KeyPress {
  key: string;
  /** The physical key: with Ctrl, a layout or a dead key may change `key` (`` ` `` especially). */
  code: string;
  control: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
}

const TILE_KEYS = ['F1', 'F2', 'F3', 'F4'];
const FULL_SIZE_CODES = ['Digit1', 'Digit2', 'Digit3', 'Digit4'];
/** Ctrl+` and Ctrl+0, for keyboards where ` is awkward or doesn't arrive with Ctrl. */
const BACK_CODES = ['Backquote', 'Digit0'];
/** Ctrl+R by the physical key, whatever the layout puts there. */
const RELOAD_CODE = 'KeyR';

/**
 * F1–F4: the Nth tile. Ctrl+1–4: the Nth tile full size. Ctrl+` or Ctrl+0: back to the layout.
 * Ctrl+R: the selected tile's game page loads again.
 */
export function readShellShortcut({
  key,
  code,
  control,
  alt,
  shift,
  meta,
}: KeyPress): ShellShortcut | null {
  if (alt || shift || meta) return null;

  if (!control) {
    const tileIndex = TILE_KEYS.indexOf(key);

    return tileIndex < 0 ? null : { action: 'focus-tile', tileIndex };
  }

  if (BACK_CODES.includes(code) || key === '`') return { action: 'back-to-layout' };
  if (code === RELOAD_CODE) return { action: 'reload' };
  const tileIndex = FULL_SIZE_CODES.indexOf(code);

  return tileIndex < 0 ? null : { action: 'full-size', tileIndex };
}
