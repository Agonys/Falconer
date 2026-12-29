import { findCooldown } from '@renderer/screens/map/skills/findCooldown';
import { formatCooldown } from '@renderer/screens/map/skills/formatCooldown';
import { getCooldownGroups } from '@renderer/screens/map/skills/getCooldownGroups';
import type { ActionRule, Cooldowns } from '@shared/views/ActionBar';
import { createActionCatalog } from '@tests/shared/support/createActionCatalog';
import { describe, expect, it } from 'vitest';

const CATALOG = createActionCatalog({
  attackSpellIds: ['test-strike'],
  areaSpellIds: ['test-wave', 'test-shout'],
  supportSpellIds: ['test-haste', 'test-shout'],
  healingRuneIds: ['test-heal-rune'],
});

const rule = (ids: Partial<ActionRule>): ActionRule => ({ conditions: [], ...ids });

describe('getCooldownGroups', () => {
  it('sorts each action into the groups it shares', () => {
    const groupsOf = (ids: Partial<ActionRule>) => getCooldownGroups(rule(ids), CATALOG);

    expect(groupsOf({ spellId: 'test-strike' })).toEqual(['attack']);
    expect(groupsOf({ spellId: 'test-wave' })).toEqual(['attack']);
    expect(groupsOf({ spellId: 'test-shout' })).toEqual(['support']);
    expect(groupsOf({ spellId: 'test-mend' })).toEqual(['heal']);
    expect(groupsOf({ runeId: 'test-blast-rune' })).toEqual(['item', 'attack']);
    expect(groupsOf({ runeId: 'test-heal-rune' })).toEqual(['item', 'heal']);
    expect(groupsOf({ potionId: 'test-potion' })).toEqual(['item']);
  });

  it('guesses no group it cannot tell', () => {
    const withoutSupport = { ...CATALOG, supportSpellIds: undefined };

    expect(getCooldownGroups(rule({ spellId: 'test-strike' }), withoutSupport)).toEqual([]);
    expect(getCooldownGroups(rule({ runeId: 'test-blast-rune' }), null)).toEqual(['item']);
  });
});

describe('findCooldown', () => {
  const cooldowns: Cooldowns = {
    groups: { attack: { endsAt: 2000, totalMs: 2000 }, item: { endsAt: 1000, totalMs: 1000 } },
    actions: { 'test-wave': { endsAt: 8000, totalMs: 8000 } },
  };

  it('takes the longest of the own and the group cooldowns', () => {
    const wave = findCooldown(rule({ spellId: 'test-wave' }), CATALOG, cooldowns, 2000);
    const strike = findCooldown(rule({ spellId: 'test-strike' }), CATALOG, cooldowns, 1500);

    expect(wave).toEqual({ remainingMs: 6000, elapsed: 0.25 });
    expect(strike).toEqual({ remainingMs: 500, elapsed: 0.75 });
  });

  it('shows none on a turned-off rule', () => {
    const off = rule({ spellId: 'test-wave', enabled: false });

    expect(findCooldown(off, CATALOG, cooldowns, 0)).toBeNull();
  });

  it('is null once the action can be used', () => {
    expect(findCooldown(rule({ potionId: 'test-potion' }), CATALOG, cooldowns, 1000)).toBeNull();
    expect(findCooldown(rule({ spellId: 'test-mend' }), CATALOG, cooldowns, 0)).toBeNull();
  });
});

describe('formatCooldown', () => {
  it('writes the time as the game does', () => {
    expect([1400, 42_000, 245_000, 5_400_000].map(formatCooldown)).toEqual([
      '1.4',
      '42',
      '4:05',
      '1:30',
    ]);
  });
});
