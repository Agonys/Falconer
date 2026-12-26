import type { ActionBar, ActionBarOrder } from '@core/actionBar/ActionBar';
import { createImportActionBarMessage } from '@main/game/actionBar/createImportActionBarMessage';
import { describe, expect, it } from 'vitest';

const HEAL = { spellId: 'test-heal', conditions: [], friendMode: 'party-lowest' };
const WAVE = { spellId: 'test-wave', conditions: [] };
const STANCE = {
  stance: 'balanced',
  movement: 'chase',
  keepDistance: 2,
  targetStrategy: 'nearest',
};

const BAR: ActionBar = { slots: [HEAL, null, WAVE], managed: false, blocked: [] };

/** The wave dragged onto the empty slot, the heal to the end: a gap in front. */
const ORDER: ActionBarOrder = {
  setName: 'Test',
  actionIds: ['test-heal', null, 'test-wave'],
  order: [null, 2, 0],
};

describe('createImportActionBarMessage', () => {
  it('overwrites the worn set with the rules moved, gaps kept', () => {
    expect(createImportActionBarMessage(BAR, 'Test', STANCE, ORDER)).toEqual({
      type: 'import-action-bar',
      name: 'Test',
      slots: [null, WAVE, HEAL],
      stance: STANCE,
      replace: true,
    });
  });

  it('never names a set that is not the one worn', () => {
    expect(createImportActionBarMessage(BAR, 'Other', STANCE, ORDER)).toBeNull();
    expect(createImportActionBarMessage(BAR, null, STANCE, ORDER)).toBeNull();
  });

  it('sends nothing for an order that loses or doubles a rule', () => {
    for (const order of [
      [null, 2, null],
      [2, 2, null],
      [0, 1, 2],
      [0, 2],
    ]) {
      expect(createImportActionBarMessage(BAR, 'Test', STANCE, { ...ORDER, order })).toBeNull();
    }
  });

  it('sends nothing once the bar changed, is managed, or the stance is unknown', () => {
    const changed = { ...ORDER, actionIds: ['test-wave', null, 'test-heal'] };

    expect(createImportActionBarMessage(BAR, 'Test', STANCE, changed)).toBeNull();
    expect(
      createImportActionBarMessage({ ...BAR, managed: true }, 'Test', STANCE, ORDER),
    ).toBeNull();
    expect(createImportActionBarMessage(BAR, 'Test', null, ORDER)).toBeNull();
  });
});
