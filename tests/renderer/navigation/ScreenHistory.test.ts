import { readButtonStep, readKeyStep } from '@renderer/navigation/readNavigationStep';
import { ScreenHistory } from '@renderer/navigation/ScreenHistory';
import { describe, expect, it } from 'vitest';

const CHARACTER = { viewId: 'character' };
const PREY = { viewId: 'prey' };
const GUILD = { viewId: 'guild' };

function createHistory(): ScreenHistory {
  const history = new ScreenHistory();
  for (const location of [CHARACTER, PREY, PREY, GUILD]) history.record('c1', 'Aldric', location);

  return history;
}

describe('ScreenHistory', () => {
  it('steps back and forward through the places, a repeated one counting once', () => {
    const history = createHistory();

    expect(history.step('c1', -1)).toEqual(PREY);
    expect(history.step('c1', -1)).toEqual(CHARACTER);
    expect(history.step('c1', -1)).toBeNull();
    expect(history.step('c1', 1)).toEqual(PREY);
  });

  it('keeps what was ahead when the restored place is recorded again', () => {
    const history = createHistory();
    history.step('c1', -1);
    history.record('c1', 'Aldric', PREY);

    expect(history.step('c1', 1)).toEqual(GUILD);
  });

  it('drops what was ahead on a new place', () => {
    const history = createHistory();
    history.step('c1', -1);
    history.record('c1', 'Aldric', { viewId: 'map' });

    expect(history.step('c1', 1)).toBeNull();
  });

  it('starts over for another character in the slot, or after a reset', () => {
    const history = createHistory();
    history.record('c1', 'Brynja', CHARACTER);
    expect(history.step('c1', -1)).toBeNull();

    history.record('c1', 'Brynja', PREY);
    history.reset('c1');
    expect(history.step('c1', -1)).toBeNull();
  });
});

describe('the back and forward controls', () => {
  it('reads the side buttons, and Alt with an arrow alone', () => {
    const alt = { altKey: true, ctrlKey: false, metaKey: false, shiftKey: false };

    expect([0, 3, 4].map((button) => readButtonStep({ button }))).toEqual([null, -1, 1]);
    expect(readKeyStep({ ...alt, key: 'ArrowLeft' })).toBe(-1);
    expect(readKeyStep({ ...alt, key: 'ArrowRight' })).toBe(1);
    expect(readKeyStep({ ...alt, key: 'ArrowLeft', altKey: false })).toBeNull();
    expect(readKeyStep({ ...alt, key: 'ArrowLeft', ctrlKey: true })).toBeNull();
  });
});
