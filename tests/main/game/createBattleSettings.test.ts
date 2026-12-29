import type { BattleSettings } from '@core/actionBar/ActionBar';
import { createBattleSettings } from '@main/game/battle/createBattleSettings';
import type { BattleClick } from '@shared/views/Hunting';
import { describe, expect, it } from 'vitest';

const SETTINGS: BattleSettings = {
  stance: 'balanced',
  movement: 'keep-distance',
  keepDistance: 3,
  targetStrategy: 'nearest',
};

const applied = (click: BattleClick, settings: BattleSettings = SETTINGS) =>
  createBattleSettings(settings, click);

describe('createBattleSettings', () => {
  it('changes only the stance', () => {
    expect(applied({ kind: 'stance', stance: 'aggressive' })).toEqual({
      ...SETTINGS,
      stance: 'aggressive',
    });
  });

  it('chases at one tile and keeps the distance above it', () => {
    expect(applied({ kind: 'distance', tiles: 1 })).toEqual({ ...SETTINGS, movement: 'chase' });
    expect(applied({ kind: 'distance', tiles: 4 })).toEqual({ ...SETTINGS, keepDistance: 4 });
    expect(applied({ kind: 'distance', tiles: 5 })).toBeNull();
  });

  it('turns kite off only while a distance is held', () => {
    expect(applied({ kind: 'kite', isOn: false })).toEqual({ ...SETTINGS, kite: false });
    expect(applied({ kind: 'kite', isOn: false }, { ...SETTINGS, movement: 'chase' })).toBeNull();
  });

  it('follows a member only when one is named', () => {
    expect(applied({ kind: 'target', targetStrategy: 'follow-party-member' })).toBeNull();
    expect(
      applied({ kind: 'target', targetStrategy: 'follow-party-member', followPlayerId: 7 }),
    ).toEqual({ ...SETTINGS, targetStrategy: 'follow-party-member', followPlayerId: 7 });
  });

  it('sends nothing for what is already set, unknown, or not known yet', () => {
    expect(applied({ kind: 'stance', stance: 'balanced' })).toBeNull();
    expect(applied({ kind: 'distance', tiles: 3 })).toBeNull();
    expect(applied({ kind: 'distance', tiles: 1 }, { ...SETTINGS, movement: 'chase' })).toBeNull();
    expect(applied({ kind: 'kite', isOn: true })).toBeNull();
    expect(applied({ kind: 'target', targetStrategy: 'nearest' })).toBeNull();
    const following = { ...SETTINGS, targetStrategy: 'follow-party-member', followPlayerId: 7 };
    expect(
      applied(
        { kind: 'target', targetStrategy: 'follow-party-member', followPlayerId: 7 },
        following,
      ),
    ).toBeNull();
    expect(applied({ kind: 'target', targetStrategy: 'weakest' })).toBeNull();
    expect(createBattleSettings(null, { kind: 'stance', stance: 'aggressive' })).toBeNull();
  });
});
