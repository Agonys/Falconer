import { createSessionState, type SessionState } from '@core/session/SessionState';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import { describe, expect, it } from 'vitest';

function carrying(count: number): SessionState {
  const state = createSessionState();
  state.inventory = {
    equipment: {},
    backpack: [{ kindId: 3031, itemId: 3031, count, stats: { name: 'gold coin', weight: 1 } }],
    satchel: [null],
  } as unknown as SessionState['inventory'];

  return state;
}

describe('toCharacterSheet: whether something changed', () => {
  it('keeps the sheet sent for a state decoded anew with the same contents', () => {
    const sent = toCharacterSheet(carrying(40), null);

    expect(toCharacterSheet(carrying(40), sent)).toBe(sent);
  });

  it('tells of a change deep in the inventory', () => {
    const sent = toCharacterSheet(carrying(40), null);
    const sheet = toCharacterSheet(carrying(41), sent);

    expect(sheet).not.toBe(sent);
    expect(sheet?.inventory?.backpack[0]?.count).toBe(41);
  });

  it('keeps the sheet sent while a value stays unknown', () => {
    const state = carrying(40);
    const sent = toCharacterSheet(state, null);

    expect(sent?.inventory?.backpack[0]?.npcValue).toBeUndefined();
    expect(toCharacterSheet(state, sent)).toBe(sent);
  });
});
