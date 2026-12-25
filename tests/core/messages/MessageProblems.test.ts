import { type MessageProblem, MessageProblems } from '@core/messages/MessageProblems';
import { describe, expect, it, vi } from 'vitest';

function create() {
  const reported: MessageProblem[] = [];
  const problems = new MessageProblems();
  problems.report = (problem) => reported.push(problem);

  return { problems, reported };
}

describe('MessageProblems', () => {
  it('reports the first of a type, then every tenfold', () => {
    const { problems, reported } = create();

    for (let index = 0; index < 1234; index += 1) problems.add('unread', 'party-update');
    problems.add('unread', 'vip-list');

    expect(reported.map(({ type, count }) => `${type} ${count}`)).toEqual([
      'party-update 1',
      'party-update 10',
      'party-update 100',
      'party-update 1000',
      'vip-list 1',
    ]);
  });

  it('runs the work, and keeps what it throws from getting out', () => {
    const { problems, reported } = create();
    const work = vi.fn(() => {
      throw new TypeError("Cannot read 'Agonys'\nsecond line of the text");
    });

    expect(() => problems.guard('chat-message', work)).not.toThrow();
    expect(work).toHaveBeenCalled();
    expect(reported).toHaveLength(1);
    expect(reported[0]).toMatchObject({ kind: 'failed', type: 'chat-message', count: 1 });
    expect(reported[0].error).toMatch(/^TypeError\n\s+at /);
    expect(reported[0].error).not.toContain('Agonys');
    expect(reported[0].error).not.toContain('second line');
  });

  it('says only the kind of a thrown value that is no error', () => {
    const { problems, reported } = create();

    problems.guard('chat-message', () => {
      throw 'a text from the game';
    });

    expect(reported[0].error).toBe('threw a string');
  });
});
