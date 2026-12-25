import {
  changeAttribute,
  changeSubject,
  createCondition,
  getActionKind,
  getAttributeChoices,
  getOperatorChoices,
  getSubjectChoices,
  stepValue,
} from '@renderer/screens/map/skills/allowedChecks';
import type { ActionCatalog, ActionCondition, ActionRule } from '@shared/views/ActionBar';
import { describe, expect, it } from 'vitest';

const CATALOG: ActionCatalog = {
  spellIds: ['heal', 'wave', 'strike', 'shield', 'group-heal'],
  attackSpellIds: ['strike'],
  areaSpellIds: ['wave'],
  targetAreaSpellIds: [],
  focusSpellIds: [],
  nearbySpellIds: ['shield'],
  healFriendSpellIds: [],
  massHealSpellIds: ['group-heal'],
  healingRuneIds: [],
  singleRuneIds: [],
  healingSpellIds: ['heal'],
  healthPotionIds: [],
  itemIds: {},
  actions: [],
};

const HEALTH: ActionCondition = {
  subject: 'player',
  attribute: 'health',
  operator: '<=',
  value: 90,
  percent: true,
};

function kindOf(rule: Partial<ActionRule>, catalog: ActionCatalog | null = CATALOG) {
  return getActionKind({ conditions: [], ...rule }, catalog);
}

function enabled(choices: { value: string; isDisabled: boolean }[]): string[] {
  return choices.filter((choice) => !choice.isDisabled).map((choice) => choice.value);
}

describe('allowed checks', () => {
  it('gives a healing spell yourself and what is on screen', () => {
    const kind = kindOf({ spellId: 'heal' });

    expect(enabled(getSubjectChoices(kind))).toEqual(['player', 'area']);
    expect(enabled(getAttributeChoices(kind, 'area'))).toEqual(['targets', 'attackers']);
    expect(enabled(getOperatorChoices(kind, 'area'))).toHaveLength(5);
  });

  it('lets an area spell count at least so many enemies, or check the target', () => {
    const kind = kindOf({ spellId: 'wave' });

    expect(enabled(getSubjectChoices(kind))).toEqual(['player', 'target', 'area']);
    expect(enabled(getOperatorChoices(kind, 'area'))).toEqual(['>=']);
    expect(changeSubject(kind, HEALTH, 'area')).toEqual({
      subject: 'area',
      attribute: 'targets',
      operator: '>=',
      value: 2,
      percent: false,
    });
  });

  it('offers only what everyone can check without the lists', () => {
    const kind = kindOf({ spellId: 'heal' }, null);

    expect(enabled(getSubjectChoices(kind))).toEqual(['player']);
    expect(enabled(getAttributeChoices(kind, 'player'))).toEqual([
      'health',
      'mana',
      'trapped',
      'paralyzed',
      'shield',
    ]);
  });

  it('gives trapped no number to compare, and HP a percent again', () => {
    const kind = kindOf({ spellId: 'heal' });
    const trapped = changeAttribute(kind, HEALTH, 'trapped');

    expect(trapped).toMatchObject({ operator: '=', value: 1, percent: false });
    expect(changeAttribute(kind, trapped, 'health')).toMatchObject({ value: 50, percent: true });
  });

  it('starts a new condition as the game does', () => {
    expect(createCondition(kindOf({ spellId: 'group-heal' }))).toMatchObject({ value: 40 });
    expect(createCondition(kindOf({ spellId: 'shield' }))).toMatchObject({ value: 1 });
    expect(createCondition(kindOf({ spellId: 'heal' }))).toMatchObject({ subject: 'player' });
  });

  it('steps by five, and by one for enemies, within a percent', () => {
    expect(stepValue({ ...HEALTH, value: 92 }, 1)).toBe(95);
    expect(stepValue({ ...HEALTH, value: 100 }, 1)).toBe(100);
    expect(stepValue({ ...HEALTH, attribute: 'targets', value: 0 }, -1)).toBe(0);
  });
});
