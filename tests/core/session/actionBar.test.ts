import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';

function startSession() {
  let receive: (message: Record<string, unknown> & { type: string }) => void = () => {};
  const session = new GameSession(
    {
      onMessage: (listener) => {
        receive = listener;

        return () => {};
      },
    },
    () => {},
  );

  return { session, receive: (message: Parameters<typeof receive>[0]) => receive(message) };
}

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
    const { session, receive } = startSession();
    receive(UPDATE);

    expect(session.snapshot.actionBar).toEqual({
      slots: [RULE, null],
      managed: false,
      blocked: [{ slot: 1, by: 0 }],
    });
  });

  it('ignores a bar with a rule it cannot read', () => {
    const { session, receive } = startSession();
    receive({ ...UPDATE, slots: [{ conditions: [] }] });

    expect(session.snapshot.actionBar).toBeNull();
  });

  it('names the active set', () => {
    const { session, receive } = startSession();
    receive({ type: 'action-bar-presets', names: ['Default', 'Party'], active: 1 });

    expect(session.snapshot.actionBarSets).toEqual({ names: ['Default', 'Party'], active: 1 });
  });
});

describe('cooldown messages', () => {
  it('keeps what player-vitals says is cooling down', () => {
    const { session, receive } = startSession();
    receive({ type: 'player-vitals', cooldowns: { attack: 2000, spells: { 'test-wave': 4000 } } });

    expect(Object.keys(session.snapshot.cooldowns.groups)).toEqual(['attack']);
    expect(Object.keys(session.snapshot.cooldowns.actions)).toEqual(['test-wave']);
  });
});
