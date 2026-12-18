import { isCameraKey } from '@renderer/screens/map/isCameraKey';
import { describe, expect, it } from 'vitest';

const SPACE = {
  code: 'Space',
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  target: { tagName: 'BODY' },
};

describe('isCameraKey', () => {
  it('takes Space on its own, also over a focused button', () => {
    expect(isCameraKey(SPACE)).toBe(true);
    expect(isCameraKey({ ...SPACE, target: { tagName: 'BUTTON' } })).toBe(true);
  });

  it('leaves other keys and Space with a modifier', () => {
    expect(isCameraKey({ ...SPACE, code: 'KeyA' })).toBe(false);
    expect(isCameraKey({ ...SPACE, ctrlKey: true })).toBe(false);
    expect(isCameraKey({ ...SPACE, shiftKey: true })).toBe(false);
  });

  it('leaves Space typed into a text field', () => {
    expect(isCameraKey({ ...SPACE, target: { tagName: 'INPUT' } })).toBe(false);
    expect(isCameraKey({ ...SPACE, target: { tagName: 'TEXTAREA' } })).toBe(false);
    expect(isCameraKey({ ...SPACE, target: { tagName: 'DIV', isContentEditable: true } })).toBe(
      false,
    );
  });
});
