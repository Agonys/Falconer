import { createRule, toPickedAction } from '@renderer/screens/map/skills/createRule';
import { listActions } from '@renderer/screens/map/skills/listActions';
import { moveSlot } from '@renderer/screens/map/skills/moveSlot';
import type { ActionCatalog, CatalogAction } from '@shared/views/ActionBar';
import { describe, expect, it } from 'vitest';

const ACTIONS: CatalogAction[] = [
  { id: 'late', kind: 'spell', name: 'Late', level: 300, vocations: ['knight'] },
  { id: 'early', kind: 'spell', name: 'Early', level: 8, vocations: ['knight'] },
  { id: 'other', kind: 'spell', name: 'Other', level: 8, vocations: ['druid'] },
  { id: 'rune', kind: 'rune', name: 'Rune', magicLevel: 4 },
];

const PLAYER = { vocation: 'knight', level: 100, magicLevel: 2 };

const CATALOG: ActionCatalog = {
  spellIds: [],
  attackSpellIds: [],
  areaSpellIds: ['wave'],
  targetAreaSpellIds: [],
  focusSpellIds: [],
  nearbySpellIds: [],
  healFriendSpellIds: ['sio'],
  massHealSpellIds: [],
  healingSpellIds: ['heal'],
  healthPotionIds: ['health-potion'],
  healingRuneIds: ['healing-rune'],
  singleRuneIds: [],
  itemIds: {},
  actions: [],
};

describe('listActions', () => {
  it('shows the vocation its own, by level, with the locked ones last', () => {
    const listed = listActions(ACTIONS, 'spell', PLAYER, '');

    expect(listed.map(({ action, isLocked }) => [action.id, isLocked])).toEqual([
      ['early', false],
      ['late', true],
    ]);
    expect(listActions(ACTIONS, 'rune', PLAYER, '')[0].isLocked).toBe(true);
    expect(listActions(ACTIONS, 'spell', PLAYER, 'ear')).toHaveLength(1);
  });
});

describe('createRule', () => {
  it('suggests a condition by the kind of action', () => {
    const rule = (id: string, kind: CatalogAction['kind']) =>
      createRule({ id, kind, name: id }, CATALOG);

    expect(rule('heal', 'spell').conditions).toMatchObject([{ attribute: 'health', value: 75 }]);
    expect(rule('wave', 'spell').conditions).toMatchObject([{ subject: 'area', value: 2 }]);
    expect(rule('mana-potion', 'potion').conditions).toMatchObject([{ attribute: 'mana' }]);
    expect(rule('sio', 'spell')).toMatchObject({ friendMode: 'party-lowest' });
    expect(toPickedAction(rule('healing-rune', 'rune'))).toEqual({
      kind: 'rune',
      id: 'healing-rune',
      healMode: 'self',
    });
  });
});

describe('moveSlot', () => {
  const slots = [{}, null, {}];

  it('swaps two slots, and is nothing once everything is back', () => {
    const moved = moveSlot(slots, null, 0, 1);

    expect(moved).toEqual([null, 0, 2]);
    expect(moveSlot(slots, moved, 1, 0)).toBeNull();
  });
});
