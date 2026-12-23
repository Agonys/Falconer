import type { GameMessage } from '@core/protocol/messageTypes';
import { GameSession } from '@core/session/GameSession';
import { describe, expect, it } from 'vitest';
import { createGuildInfo } from './guildInfo';

function startSession() {
  let receive: (message: GameMessage) => void = () => {};
  const session = new GameSession(
    {
      onMessage: (listener) => {
        receive = listener;

        return () => {};
      },
    },
    () => {},
  );
  const send = (message: GameMessage) => receive(message);

  return { session, send };
}

const HISTORY = {
  type: 'guild-chat-history',
  lines: [{ atMs: 1000, author: 'Briar', rankLevel: 1, text: 'hello' }],
};

describe('guild messages', () => {
  it('reads the guild, and says when there is none', () => {
    const { session, send } = startSession();
    expect(session.snapshot.isGuildKnown).toBe(false);

    send({ type: 'guild-info', guild: createGuildInfo() });
    expect(session.snapshot.guild?.details).toMatchObject({
      name: 'Test Guild',
      rankLevel: 2,
      bankGold: 5_000_000,
      offerings: { unlockedCount: 1, bankItems: [{ amount: 500 }], ownItems: [{ count: 20 }] },
    });

    send({ type: 'guild-info', guild: null });
    expect(session.snapshot).toMatchObject({ guild: null, isGuildKnown: true });
  });

  it('keeps the expeditions when the rest of the guild is not as expected', () => {
    const { session, send } = startSession();
    send({ type: 'guild-info', guild: createGuildInfo({ members: [{ name: 'Aster' }] }) });

    expect(session.snapshot.guild).toMatchObject({
      details: null,
      expeditions: { endsAt: 5000 },
    });
  });

  it('reads until when a perk burns', () => {
    const { session, send } = startSession();
    const active = { perkId: 'fury', tier: 1, untilMs: 9000 };
    const offerings = { endsAtMs: 5000, altars: [{ slot: 0, active }], unlocked: 1 };
    send({ type: 'guild-info', guild: createGuildInfo({ offerings }) });

    expect(session.snapshot.guild?.details?.offerings?.altars[0]?.active).toEqual({
      perkId: 'fury',
      value: null,
      until: 9000,
    });
  });

  it('follows a member who comes and goes', () => {
    const { session, send } = startSession();
    send({ type: 'guild-info', guild: createGuildInfo() });
    const memberNow = () => session.snapshot.guild?.details?.members[1];

    send({ type: 'guild-member-status', name: 'Briar', online: false, level: 101, lastSeenAt: 7 });
    expect(memberNow()).toMatchObject({ isOnline: false, level: 101, lastSeenAt: 7 });

    send({ type: 'guild-member-status', name: 'Briar', online: true });
    expect(memberNow()).toMatchObject({ isOnline: true, level: 101, lastSeenAt: null });
  });

  it('adds what is said to the chat once its history came', () => {
    const { session, send } = startSession();
    send({ type: 'guild-info', guild: createGuildInfo() });
    const line = { type: 'chat-message', channel: 'guild', author: 'Aster', text: 'hi' };
    send(line);
    expect(session.snapshot.guildChat).toBeNull();

    send(HISTORY);
    send(line);
    send({ ...line, channel: 'global' });
    expect(session.snapshot.guildChat).toMatchObject([
      { author: 'Briar', text: 'hello' },
      { author: 'Aster', rankLevel: 2, text: 'hi' },
    ]);
  });

  it('forgets the chat and the history of another guild', () => {
    const { session, send } = startSession();
    send({ type: 'guild-info', guild: createGuildInfo() });
    send(HISTORY);
    send({ type: 'guild-log', entries: [{ atMs: 1, kind: 'joined', actorName: 'Aster' }] });
    send({ type: 'guild-info', guild: createGuildInfo({ points: 151 }) });
    expect(session.snapshot.guildLog).toHaveLength(1);

    send({ type: 'guild-info', guild: createGuildInfo({ name: 'Other Guild' }) });
    expect(session.snapshot).toMatchObject({ guildLog: null, guildChat: null });
  });

  it('keeps the game’s answers to guild clicks, and no other line', () => {
    const { session, send } = startSession();
    send({ type: 'system-message', text: 'Dispatch: 1 leaf delivered to the guild bank.' });
    expect(session.snapshot.guildNotice).toBeNull();

    send({
      type: 'system-message',
      text: 'You deposited 1 gold in the guild bank.',
      template: 'You deposited {gold} gold in the guild bank.',
    });
    expect(session.snapshot.guildNotice).toMatchObject({ isRefusal: false, count: 1 });

    send({ type: 'system-message', text: 'Your guild has no free member slots.' });
    expect(session.snapshot.guildNotice).toMatchObject({ isRefusal: true, count: 2 });
  });
});
