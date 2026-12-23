import { GameSession } from '@core/session/GameSession';
import { createSocialMessage } from '@core/social/createSocialMessage';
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

const LIST = {
  type: 'vip-list',
  entries: [
    { name: 'Aster', online: true, level: 120, vocation: 'druid' },
    { name: 'Briar', online: false, level: 80, vocation: 'knight', lastSeenAt: 1000 },
    { name: 'Cedar', online: false },
  ],
};

describe('social messages', () => {
  it('keeps the friends list, with null for what an entry leaves out', () => {
    const { session, receive } = startSession();
    receive(LIST);

    expect(session.snapshot.social.friends?.[2]).toEqual({
      name: 'Cedar',
      isOnline: false,
      level: null,
      vocation: null,
      lastSeenAt: null,
    });
  });

  it('ignores a list with a wrong entry', () => {
    const { session, receive } = startSession();
    receive({ type: 'vip-list', entries: [{ name: 'Aster' }] });

    expect(session.snapshot.social.friends).toBeNull();
  });

  it('moves one friend by vip-status, keeping what it leaves out', () => {
    const { session, receive } = startSession();
    receive(LIST);
    receive({ type: 'vip-status', name: 'Aster', online: false, lastSeenAt: 5000 });
    receive({ type: 'vip-status', name: 'Briar', online: true, level: 81 });

    expect(session.snapshot.social.friends?.slice(0, 2)).toEqual([
      { name: 'Aster', isOnline: false, level: 120, vocation: 'druid', lastSeenAt: 5000 },
      { name: 'Briar', isOnline: true, level: 81, vocation: 'knight', lastSeenAt: null },
    ]);
  });

  it('adds nobody by vip-status', () => {
    const { session, receive } = startSession();
    receive(LIST);
    receive({ type: 'vip-status', name: 'Nobody', online: true });

    expect(session.snapshot.social.friends).toHaveLength(3);
  });

  it('keeps the ignored names', () => {
    const { session, receive } = startSession();
    receive({ type: 'ignore-list', names: ['Dusk'] });
    receive({ type: 'ignore-list', names: [1] });

    expect(session.snapshot.social.ignored).toEqual(['Dusk']);
  });

  it('keeps a refusal and counts it, and no other line', () => {
    const { session, receive } = startSession();
    const refusal = {
      type: 'system-message',
      text: 'There is no character named "Dusk".',
      template: 'There is no character named "{name}".',
    };
    receive(refusal);
    receive({ type: 'system-message', text: 'You invited Dusk to join you.' });
    receive(refusal);

    expect(session.snapshot.social.refusal).toEqual({ text: refusal.text, count: 2 });
  });
});

describe('createSocialMessage', () => {
  it('sends the game’s own message for each click', () => {
    expect(createSocialMessage({ type: 'friend-add', name: ' Aster ' })).toEqual({
      type: 'vip-add',
      name: 'Aster',
    });
    expect(createSocialMessage({ type: 'friend-remove', name: 'Aster' })?.type).toBe('vip-remove');
    expect(createSocialMessage({ type: 'ignore-add', name: 'Aster' })?.type).toBe('ignore-add');
    expect(createSocialMessage({ type: 'party-invite', name: 'Aster' })?.type).toBe(
      'party-invite-name',
    );
  });

  it('sends nothing without a name', () => {
    expect(createSocialMessage({ type: 'ignore-remove', name: '  ' })).toBeNull();
  });
});
