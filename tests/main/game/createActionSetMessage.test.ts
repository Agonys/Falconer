import type { ActionBar, ActionSetClick } from '@core/actionBar/ActionBar';
import { createActionSetMessage } from '@main/game/actionBar/createActionSetMessage';
import { describe, expect, it } from 'vitest';

const BAR: ActionBar = {
  slots: [{ spellId: 'test-heal', conditions: [] }, null],
  managed: false,
  blocked: [],
};
const SETS = { names: ['Default', 'Bosses', 'Party'], active: 1 };

function send(click: ActionSetClick, bar: ActionBar = BAR, sets = SETS) {
  return createActionSetMessage(bar, sets, click);
}

describe('createActionSetMessage', () => {
  it('switches to another set, by the index and name shown', () => {
    expect(send({ kind: 'switch', index: 2, name: 'Party' })).toEqual({
      type: 'select-action-bar-preset',
      index: 2,
    });
    expect(send({ kind: 'switch', index: 1, name: 'Bosses' })).toBeNull();
    expect(send({ kind: 'switch', index: 2, name: 'Gone' })).toBeNull();
  });

  it('saves under a new name only, within the game’s limits', () => {
    expect(send({ kind: 'save', name: ' New ' })).toEqual({
      type: 'save-action-bar-preset',
      name: 'New',
    });
    expect(send({ kind: 'save', name: 'party' })).toBeNull();
    expect(send({ kind: 'save', name: ' ' })).toBeNull();
    expect(send({ kind: 'save', name: 'x'.repeat(25) })).toBeNull();

    const full = { names: Array.from({ length: 20 }, (_, i) => `Set ${i}`), active: 0 };
    expect(send({ kind: 'save', name: 'New' }, BAR, full)).toBeNull();
  });

  it('deletes the set worn only, never the first', () => {
    expect(send({ kind: 'delete', index: 1, name: 'Bosses' })).toEqual({
      type: 'delete-action-bar-preset',
      index: 1,
    });
    expect(send({ kind: 'delete', index: 2, name: 'Party' })).toBeNull();
    expect(
      send({ kind: 'delete', index: 0, name: 'Default' }, BAR, { ...SETS, active: 0 }),
    ).toBeNull();
  });

  it('clears the bar while the set asked about is worn and holds something', () => {
    expect(send({ kind: 'clear', name: 'Bosses' })).toEqual({ type: 'clear-action-bar' });
    expect(send({ kind: 'clear', name: 'Party' })).toBeNull();
    expect(send({ kind: 'clear', name: 'Bosses' }, { ...BAR, slots: [null, null] })).toBeNull();
  });

  it('sends nothing while the game keeps the bar itself', () => {
    expect(send({ kind: 'clear', name: 'Bosses' }, { ...BAR, managed: true })).toBeNull();
  });
});
