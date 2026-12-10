import { Arrangement } from '@renderer/stores/arrangement.svelte';
import { describe, expect, it } from 'vitest';

describe('a tile drag', () => {
  it('can drop on another tile', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    expect(arrangement.canDropOn('slot-2', 'tile')).toBe(true);
  });

  it('cannot drop on a pane', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    expect(arrangement.canDropOn('slot-2', 'pane')).toBe(false);
  });

  it('cannot drop on itself', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'tile');
    expect(arrangement.canDropOn('slot-1', 'tile')).toBe(false);
  });
});

describe('a pane drag', () => {
  it('can drop on another pane', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'pane');
    expect(arrangement.canDropOn('slot-2', 'pane')).toBe(true);
  });

  it('cannot drop on a tile', () => {
    const arrangement = new Arrangement();
    arrangement.startDrag('slot-1', 'pane');
    expect(arrangement.canDropOn('slot-2', 'tile')).toBe(false);
  });
});

describe('with no drag going on', () => {
  it('nothing can be dropped', () => {
    const arrangement = new Arrangement();
    expect(arrangement.canDropOn('slot-2', 'tile')).toBe(false);
  });
});
