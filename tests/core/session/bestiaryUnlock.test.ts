import { startSession } from '@tests/core/support/startSession';
import { describe, expect, it } from 'vitest';

const startWithGold = () =>
  startSession([
    {
      type: 'bestiary-progress',
      kills: { falconKnight: 20000 },
      stages: {},
      completed: 1,
      total: 270,
      bonusPercent: 41,
    },
    { type: 'player-inventory', slots: [], equipment: {}, gold: 5_000_000 },
  ]);

const UNLOCKED = {
  type: 'system-message',
  text: 'Bestiary stage 2 unlocked for Falcon Knight for 1575000 gold. Your bestiary experience bonus is now +42%.',
  template:
    'Bestiary stage {stage} unlocked for {monster} for {amount} gold. Your bestiary experience bonus is now +{percent}%.',
  params: { stage: 2, monster: 'Falcon Knight', amount: 1575000, percent: 42 },
};

describe('the answer to an unlock', () => {
  it('raises the stage and the bonus, and takes the gold paid', () => {
    const { session, send } = startWithGold();
    const before = session.snapshot.gold ?? 0;
    send(UNLOCKED);

    expect(session.snapshot.bestiaryStages).toEqual({ falconKnight: 1 });
    expect(session.snapshot.gold).toBe(before - 1575000);
    expect(session.snapshot.bestiaryProgress?.experiencePercent).toBe(42);
    expect(session.snapshot.bestiaryUnlockAnswer).toEqual({
      text: UNLOCKED.text,
      isRefusal: false,
      count: 1,
    });
  });

  it('keeps a refusal to show, and changes nothing else', () => {
    const { session, send } = startWithGold();
    const text = 'Stage 2 of Falcon Knight still needs 10 kills before it can be unlocked.';
    send({
      type: 'system-message',
      text,
      template: 'Stage {stage} of {monster} still needs {kills} kills before it can be unlocked.',
      params: { stage: 2, monster: 'Falcon Knight', kills: 10 },
    });

    expect(session.snapshot.bestiaryStages).toEqual({});
    expect(session.snapshot.bestiaryUnlockAnswer).toEqual({ text, isRefusal: true, count: 1 });
  });

  it('ignores another line, and an unlock with a field missing', () => {
    const { session, send } = startWithGold();
    send({ type: 'system-message', text: 'You feel better.' });
    send({ ...UNLOCKED, params: { stage: 2, monster: 'Falcon Knight' } });

    expect(session.snapshot.bestiaryStages).toEqual({});
    expect(session.snapshot.bestiaryUnlockAnswer).toBeNull();
  });
});
