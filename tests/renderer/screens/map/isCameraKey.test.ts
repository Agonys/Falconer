import { isCameraKey } from '@renderer/screens/map/isCameraKey';
import { DEFAULT_KEY_BINDINGS } from '@shared/settings/keyboardBindings';
import { describe, expect, it } from 'vitest';

const SPACE = {
  key: ' ',
  code: 'Space',
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  target: { tagName: 'BODY' },
};

const CHORD = DEFAULT_KEY_BINDINGS['map-follow'];

describe('isCameraKey', () => {
  it('takes Space on its own, also over a focused button', () => {
    expect(isCameraKey(SPACE, CHORD)).toBe(true);
    expect(isCameraKey({ ...SPACE, target: { tagName: 'BUTTON' } }, CHORD)).toBe(true);
  });

  it('leaves other keys and Space with a modifier', () => {
    expect(isCameraKey({ ...SPACE, code: 'KeyA' }, CHORD)).toBe(false);
    expect(isCameraKey({ ...SPACE, ctrlKey: true }, CHORD)).toBe(false);
    expect(isCameraKey({ ...SPACE, shiftKey: true }, CHORD)).toBe(false);
    expect(isCameraKey(SPACE, null)).toBe(false);
  });

  it('leaves Space typed into a text field', () => {
    for (const target of [
      { tagName: 'INPUT' },
      { tagName: 'TEXTAREA' },
      { tagName: 'DIV', isContentEditable: true },
    ]) {
      expect(isCameraKey({ ...SPACE, target }, CHORD)).toBe(false);
    }
  });
});
