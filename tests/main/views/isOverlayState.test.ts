import { isOverlayState } from '@main/views/isOverlayState';
import { describe, expect, it } from 'vitest';

describe('isOverlayState', () => {
  it('takes "Close the app?" with or without a restart', () => {
    expect(isOverlayState({ kind: 'exit' })).toBe(true);
    expect(isOverlayState({ kind: 'exit', isRestart: true })).toBe(true);
    expect(isOverlayState({ kind: 'exit', isRestart: 'yes' })).toBe(false);
  });
});
