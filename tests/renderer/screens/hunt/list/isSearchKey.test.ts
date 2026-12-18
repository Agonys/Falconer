import { isSearchKey } from '@renderer/screens/hunt/list/isSearchKey';
import { describe, expect, it } from 'vitest';

const CTRL_F = { code: 'KeyF', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false };

describe('isSearchKey', () => {
  it('takes Ctrl+F', () => {
    expect(isSearchKey(CTRL_F)).toBe(true);
  });

  it('leaves F alone, another key and Ctrl+F with another modifier', () => {
    expect(isSearchKey({ ...CTRL_F, ctrlKey: false })).toBe(false);
    expect(isSearchKey({ ...CTRL_F, code: 'KeyG' })).toBe(false);
    expect(isSearchKey({ ...CTRL_F, shiftKey: true })).toBe(false);
    expect(isSearchKey({ ...CTRL_F, altKey: true })).toBe(false);
    expect(isSearchKey({ ...CTRL_F, metaKey: true })).toBe(false);
  });
});
