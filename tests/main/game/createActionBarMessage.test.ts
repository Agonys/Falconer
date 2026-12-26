import type { ActionBar } from '@core/actionBar/ActionBar';
import { createActionBarMessage } from '@main/game/actionBar/createActionBarMessage';
import { describe, expect, it } from 'vitest';

const CONDITION = {
  subject: 'player',
  attribute: 'health',
  operator: '<=',
  value: 50,
  percent: true,
};

const BAR: ActionBar = {
  slots: [
    { spellId: 'test-heal', conditions: [], enabled: false, excludedMonsters: ['rat'] },
    null,
  ],
  managed: false,
  blocked: [],
};

const EDIT = {
  slot: 0,
  actionId: 'test-heal',
  change: {
    action: { kind: 'spell' as const, id: 'test-heal' },
    conditions: [CONDITION],
    isEnabled: true,
  },
};

describe('createActionBarMessage', () => {
  it('changes the conditions and on/off, and keeps the rest of the rule', () => {
    expect(createActionBarMessage(BAR, EDIT)).toEqual({
      type: 'set-action-slot',
      slot: 0,
      rule: { spellId: 'test-heal', conditions: [CONDITION], excludedMonsters: ['rat'] },
    });
  });

  it('replaces the ignored creatures when the click says them', () => {
    const ignoring = (excludedMonsters: string[]) =>
      createActionBarMessage(BAR, { ...EDIT, change: { ...EDIT.change, excludedMonsters } });

    expect(ignoring(['bat'])?.rule).toMatchObject({ excludedMonsters: ['bat'] });
    expect(ignoring([])?.rule).not.toHaveProperty('excludedMonsters');
  });

  it('switches a rule off with enabled false', () => {
    const message = createActionBarMessage(BAR, {
      ...EDIT,
      change: { ...EDIT.change, conditions: [], isEnabled: false },
    });

    expect(message?.rule).toMatchObject({ enabled: false });
  });

  it('removes with a null rule', () => {
    expect(createActionBarMessage(BAR, { ...EDIT, change: null })).toEqual({
      type: 'set-action-slot',
      slot: 0,
      rule: null,
    });
  });

  it('puts a new action in an empty slot, or over another, with nothing of the old one', () => {
    const change = {
      action: { kind: 'rune' as const, id: 'test-rune', healMode: 'self' as const },
      conditions: [],
      isEnabled: true,
    };
    const rule = { runeId: 'test-rune', conditions: [], healMode: 'self' };

    expect(createActionBarMessage(BAR, { slot: 1, actionId: null, change })?.rule).toEqual(rule);
    expect(createActionBarMessage(BAR, { slot: 0, actionId: 'test-heal', change })?.rule).toEqual(
      rule,
    );
  });

  it('sends nothing for a managed bar, or a slot that holds another action now', () => {
    expect(createActionBarMessage({ ...BAR, managed: true }, EDIT)).toBeNull();
    expect(createActionBarMessage(BAR, { ...EDIT, slot: 1 })).toBeNull();
    expect(createActionBarMessage(BAR, { ...EDIT, actionId: 'other' })).toBeNull();
    expect(createActionBarMessage(null, EDIT)).toBeNull();
  });
});
