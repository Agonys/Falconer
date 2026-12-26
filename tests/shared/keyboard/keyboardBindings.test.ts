import {
  DEFAULT_KEY_BINDINGS,
  findBoundShortcut,
  isKeyboardBindings,
  sanitizeKeyboardBindings,
} from '@shared/settings/keyboardBindings';
import { readShellShortcut } from '@shared/views/readShellShortcut';
import { describe, expect, it } from 'vitest';

const F1 = { code: 'F1', control: false, alt: false, shift: false, meta: false };
const F6 = { ...F1, code: 'F6' };

describe('key bindings', () => {
  it('has allowed, distinct defaults', () => {
    expect(isKeyboardBindings(DEFAULT_KEY_BINDINGS)).toBe(true);
  });

  it('refuses two shortcuts on the same keys, and a missing one', () => {
    expect(isKeyboardBindings({ ...DEFAULT_KEY_BINDINGS, reload: F1 })).toBe(false);
    expect(isKeyboardBindings({ reload: F6 })).toBe(false);
    expect(findBoundShortcut(DEFAULT_KEY_BINDINGS, F1, 'reload')).toBe('focus-tile-1');
    expect(findBoundShortcut(DEFAULT_KEY_BINDINGS, F1, 'focus-tile-1')).toBeNull();
  });

  it('keeps stored choices, and gives the rest their default', () => {
    const stored = { reload: F6, 'hunt-search': { code: 'KeyK' }, 'map-follow': null };
    const bindings = sanitizeKeyboardBindings(stored);

    expect(bindings).toEqual({ ...DEFAULT_KEY_BINDINGS, reload: F6, 'map-follow': null });
  });

  it('drops a saved key of a shortcut that is gone', () => {
    const stored = { ...DEFAULT_KEY_BINDINGS, 'screen-back': F6 };

    expect(sanitizeKeyboardBindings(stored)).toEqual(DEFAULT_KEY_BINDINGS);
  });

  it('leaves a shortcut unset when a stored choice has its default keys', () => {
    const bindings = sanitizeKeyboardBindings({ reload: F1 });

    expect(bindings.reload).toEqual(F1);
    expect(bindings['focus-tile-1']).toBeNull();
    expect(isKeyboardBindings(bindings)).toBe(true);
  });

  it('runs a rebound shortcut on its new keys only', () => {
    const bindings = { ...DEFAULT_KEY_BINDINGS, reload: F6 };

    expect(readShellShortcut({ ...F6, key: 'F6' }, bindings)).toEqual({ action: 'reload' });
    const oldKeys = { ...F1, key: 'r', code: 'KeyR', control: true };
    expect(readShellShortcut(oldKeys, bindings)).toBeNull();
  });
});
