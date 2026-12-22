import { assignNotices } from '@renderer/shell/notices/assignNotices';
import { describe, expect, it } from 'vitest';

describe('assignNotices', () => {
  it('gives the characters off screen to the minimal pane nearest to the top right', () => {
    const minimal = ['a', 'b', 'c'];

    expect(assignNotices('a', ['a', 'b'], minimal)).toEqual(['a']);
    expect(assignNotices('b', ['a', 'b'], minimal)).toEqual(['b', 'c']);
  });

  it('passes over a regular pane, whose game page would cover them', () => {
    expect(assignNotices('b', ['a', 'b'], ['a', 'c'])).toEqual([]);
    expect(assignNotices('a', ['a', 'b'], ['a', 'c'])).toEqual(['a', 'c']);
  });

  it('gives a pane kept off screen nothing', () => {
    expect(assignNotices('c', ['a'], ['a', 'c'])).toEqual([]);
  });
});
