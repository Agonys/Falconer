import { noticePaneFor } from '@renderer/shell/notices/noticePaneFor';
import { describe, expect, it } from 'vitest';

describe('noticePaneFor', () => {
  it('is the slot’s own pane while it is on screen', () => {
    expect(noticePaneFor('a', ['a', 'b'])).toBe('a');
  });

  it('is the pane nearest to the top right for a slot off screen', () => {
    expect(noticePaneFor('d', ['a'])).toBe('a');
    expect(noticePaneFor('d', ['a', 'b'])).toBe('b');
    expect(noticePaneFor('e', ['a', 'b', 'c', 'd'])).toBe('b');
  });
});
