import { checkContextSize } from '@scripts/checkContextSize.mts';
import { describe, expect, it } from 'vitest';

const START = JSON.stringify({
  type: 'user',
  message: { content: '<command-name>/orchestrator</command-name>' },
});

function reply(cacheReadTokens: number, isSidechain = false): string {
  const usage = { input_tokens: 2, cache_read_input_tokens: cacheReadTokens };

  return JSON.stringify({ type: 'assistant', isSidechain, message: { usage } });
}

describe('checkContextSize', () => {
  it('warns a large orchestrator thread with its size', () => {
    expect(checkContextSize([START, reply(150_000)])).toContain('150k');
  });

  it('says nothing while the orchestrator is small', () => {
    expect(checkContextSize([START, reply(90_000)])).toBeNull();
  });

  it('says nothing to a thread that is not the orchestrator', () => {
    expect(checkContextSize([reply(200_000)])).toBeNull();
  });

  it('measures the latest reply, so a compacted thread stops warning', () => {
    expect(checkContextSize([START, reply(200_000), reply(60_000)])).toBeNull();
  });

  it('leaves out subagent replies and messages with no usage', () => {
    const lines = [START, reply(150_000), reply(30_000, true), reply(-2)];

    expect(checkContextSize(lines)).toContain('150k');
  });
});
