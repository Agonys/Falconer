import {
  isMinimizableWindow,
  parseMinimizedWindows,
} from '@features/minimizeWindows/page/minimizedWindows';
import { describe, expect, it } from 'vitest';

describe('parseMinimizedWindows', () => {
  it('reads the stored windows', () => {
    expect(parseMinimizedWindows('["chat-panel","loot-window"]')).toEqual(
      new Set(['chat-panel', 'loot-window']),
    );
  });

  it('drops names that are not minimizable windows', () => {
    expect(parseMinimizedWindows('["chat-panel","hunt-analyzer-window",3]')).toEqual(
      new Set(['chat-panel']),
    );
  });

  it.each([
    { case: 'nothing stored', stored: null },
    { case: 'broken JSON', stored: '[chat' },
    { case: 'not a list', stored: '{"chat-panel":true}' },
  ])('gives none for $case', ({ stored }) => {
    expect(parseMinimizedWindows(stored)).toEqual(new Set());
  });
});

describe('isMinimizableWindow', () => {
  it('leaves out the windows the game minimizes itself', () => {
    expect(isMinimizableWindow('hunt-analyzer-window')).toBe(false);
    expect(isMinimizableWindow('friends-window')).toBe(false);
    expect(isMinimizableWindow('party-window')).toBe(true);
  });
});
