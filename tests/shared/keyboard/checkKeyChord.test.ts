import { checkKeyChord } from '@shared/keyboard/checkKeyChord';
import { formatKeyChord } from '@shared/keyboard/formatKeyChord';
import type { KeyChord } from '@shared/keyboard/KeyChord';
import { describe, expect, it } from 'vitest';

function chord(code: string, held: Partial<KeyChord> = {}): KeyChord {
  return { code, control: false, alt: false, shift: false, meta: false, ...held };
}

describe('checkKeyChord', () => {
  it.each([
    chord('F5'),
    chord('F5', { control: true, alt: true }),
    chord('KeyK', { control: true }),
    chord('KeyK', { alt: true }),
    chord('ArrowLeft', { alt: true }),
  ])('allows $code $control $alt', (allowed) => {
    expect(checkKeyChord('reload', allowed)).toBeNull();
  });

  it.each([
    { case: 'a letter alone', refused: chord('KeyK') },
    { case: 'a shifted letter', refused: chord('KeyK', { shift: true }) },
    { case: 'Space alone', refused: chord('Space') },
    { case: 'an arrow alone', refused: chord('ArrowUp') },
    { case: 'AltGr', refused: chord('KeyE', { control: true, alt: true }) },
    { case: 'copy', refused: chord('KeyC', { control: true }) },
    { case: 'word jump', refused: chord('ArrowLeft', { control: true }) },
    { case: 'Alt+Tab', refused: chord('Tab', { alt: true }) },
    { case: 'F12', refused: chord('F12') },
    { case: 'Alt+F4', refused: chord('F4', { alt: true }) },
    { case: 'a modifier alone', refused: chord('ControlLeft', { control: true }) },
  ])('refuses $case', ({ refused }) => {
    expect(checkKeyChord('reload', refused)).not.toBeNull();
  });

  const FIXED_KEY = 'Esc, Enter and F12 can’t be bound, and Tab only with Ctrl.';
  const SYSTEM_KEY = 'The Super / Windows key belongs to the system.';

  it.each([
    { case: 'Esc', refused: chord('Escape'), reason: FIXED_KEY },
    { case: 'Tab alone', refused: chord('Tab'), reason: FIXED_KEY },
    { case: 'Shift+Tab', refused: chord('Tab', { shift: true }), reason: FIXED_KEY },
    { case: 'Super', refused: chord('KeyK', { meta: true }), reason: SYSTEM_KEY },
  ])('refuses $case and says why', ({ refused, reason }) => {
    expect(checkKeyChord('reload', refused)).toBe(reason);
  });

  it('lets Tab be bound with Ctrl', () => {
    expect(checkKeyChord('next-character', chord('Tab', { control: true }))).toBeNull();
  });

  it('refuses copy by what the key types, on another layout', () => {
    expect(checkKeyChord('reload', chord('KeyI', { control: true }), 'c')).not.toBeNull();
  });

  it('lets the map key, never read in a text field, be a plain key', () => {
    expect(checkKeyChord('map-follow', chord('KeyK'))).toBeNull();
    expect(checkKeyChord('map-follow', chord('Enter'))).not.toBeNull();
  });
});

describe('formatKeyChord', () => {
  it('names the modifiers and the key', () => {
    expect(formatKeyChord(chord('Digit1', { control: true }))).toBe('Ctrl+1');
    expect(formatKeyChord(chord('ArrowLeft', { alt: true }))).toBe('Alt+Left');
    expect(formatKeyChord(chord('KeyR', { control: true, shift: true }))).toBe('Ctrl+Shift+R');
    expect(formatKeyChord(null)).toBe('Not set');
  });
});
