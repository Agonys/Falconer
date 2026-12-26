import type { KeyChord } from './KeyChord';

const NAMES: Record<string, string> = {
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
};

function nameKey(code: string): string {
  return NAMES[code] ?? code.replace(/^(Key|Digit)/, '');
}

/** "Ctrl+1", "Alt+Left", "F3"; "Not set" for none. */
export function formatKeyChord(chord: KeyChord | null): string {
  if (!chord) return 'Not set';

  const parts = [
    chord.control && 'Ctrl',
    chord.alt && 'Alt',
    chord.shift && 'Shift',
    chord.meta && 'Super',
    nameKey(chord.code),
  ];

  return parts.filter(Boolean).join('+');
}
