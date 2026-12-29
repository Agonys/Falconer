import { startSession } from '@tests/core/support/startSession';
import { describe, expect, it } from 'vitest';

const RULE = {
  spellId: 'test-heal',
  conditions: [
    { subject: 'player', attribute: 'health', operator: '<=', value: 90, percent: true },
  ],
  excludedMonsters: ['rat'],
};

const UPDATE = {
  type: 'action-bar-update',
  slots: [RULE, null],
  managed: false,
  blocked: [{ slot: 1, by: 0 }],
};

describe('action bar messages', () => {
  it('keeps the bar with every field of its rules', () => {
    const { session, send } = startSession();
    send(UPDATE);

    expect(session.snapshot.actionBar).toEqual({
      slots: [RULE, null],
      managed: false,
      blocked: [{ slot: 1, by: 0 }],
    });
  });

  it('ignores a bar with a rule it cannot read', () => {
    const { session, send } = startSession();
    send({ ...UPDATE, slots: [{ conditions: [] }] });

    expect(session.snapshot.actionBar).toBeNull();
  });

  it('names the active set', () => {
    const { session, send } = startSession();
    send({ type: 'action-bar-presets', names: ['Default', 'Party'], active: 1 });

    expect(session.snapshot.actionBarSets).toEqual({ names: ['Default', 'Party'], active: 1 });
  });
});

describe('cooldown messages', () => {
  it('keeps what player-vitals says is cooling down', () => {
    const { session, send } = startSession();
    send({ type: 'player-vitals', cooldowns: { attack: 2000, spells: { 'test-wave': 4000 } } });

    expect(Object.keys(session.snapshot.cooldowns.groups)).toEqual(['attack']);
    expect(Object.keys(session.snapshot.cooldowns.actions)).toEqual(['test-wave']);
  });
});
