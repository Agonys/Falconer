import type { ActionBar } from '@core/actionBar/ActionBar';
import { createActionBarMessage } from '@main/game/actionBar/createActionBarMessage';
import { listSavedActions } from '@renderer/screens/map/skills/listSavedActions';
import { toAppliedChange } from '@renderer/screens/map/skills/toAppliedChange';
import type { CatalogAction, SavedAction } from '@shared/views/ActionBar';
import { createActionCatalog } from '@tests/shared/support/createActionCatalog';
import { describe, expect, it } from 'vitest';

const ACTIONS: CatalogAction[] = [
  { id: 'late', kind: 'spell', name: 'Late', level: 300, vocations: ['knight'] },
  { id: 'early', kind: 'spell', name: 'Early', level: 8, vocations: ['knight'] },
  { id: 'other', kind: 'spell', name: 'Other', level: 8, vocations: ['druid'] },
];

const PLAYER = { vocation: 'knight', level: 100, magicLevel: 2 };

const CATALOG = createActionCatalog({
  healFriendSpellIds: ['sio'],
  healingRuneIds: ['healing-rune'],
});

function saved(key: string, id: string): SavedAction {
  return { key, action: { kind: 'spell', id }, conditions: [], isEnabled: true };
}

describe('listSavedActions', () => {
  it('hides other vocations, and puts what cannot be applied last', () => {
    const list = [
      saved('1', 'late'),
      saved('2', 'gone'),
      saved('3', 'early'),
      saved('4', 'other'),
      saved('5', 'early'),
    ];
    const listed = listSavedActions(list, ACTIONS, PLAYER, '');

    expect(listed.map(({ saved: { key }, isLocked }) => [key, isLocked])).toEqual([
      ['3', false],
      ['5', false],
      ['2', true],
      ['1', true],
    ]);
    expect(listSavedActions(list, ACTIONS, PLAYER, 'ear')).toHaveLength(2);
  });
});

describe('toAppliedChange', () => {
  const rule = {
    spellId: 'sio',
    conditions: [],
    friendMode: 'name',
    friendName: 'Someone',
  };
  const bar: ActionBar = { slots: [rule, null], managed: false, blocked: [] };
  const change = toAppliedChange({ ...saved('1', 'sio'), isEnabled: false }, CATALOG);

  it('keeps the heal target of a slot that holds the action already', () => {
    expect(createActionBarMessage(bar, { slot: 0, actionId: 'sio', change })).toEqual({
      type: 'set-action-slot',
      slot: 0,
      rule: { ...rule, enabled: false },
    });
  });

  it("gives a new friend heal the game's target", () => {
    expect(createActionBarMessage(bar, { slot: 1, actionId: null, change })).toMatchObject({
      slot: 1,
      rule: { spellId: 'sio', friendMode: 'party-lowest' },
    });
  });

  it('clears ignored creatures when the saved action ignores none', () => {
    const ignoring = { ...bar, slots: [{ ...rule, excludedMonsters: ['rat'] }] };
    const cleared = toAppliedChange({ ...saved('1', 'sio'), excludedMonsters: [] }, CATALOG);
    const message = createActionBarMessage(ignoring, {
      slot: 0,
      actionId: 'sio',
      change: cleared,
    });

    expect(message?.rule).not.toHaveProperty('excludedMonsters');
  });
});
