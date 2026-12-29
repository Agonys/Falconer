import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

interface HookSettings {
  hooks: { UserPromptSubmit: { hooks: { command: string }[] }[] };
}

const settings = JSON.parse(readFileSync(resolve('.claude/settings.json'), 'utf8')) as HookSettings;
/** The command Claude Code runs, so a wrong path in the settings fails here too. */
const COMMAND = settings.hooks.UserPromptSubmit[0].hooks[0].command;
const START = {
  type: 'user',
  message: { content: '<command-name>/orchestrator</command-name>' },
};

let folder: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'falconer-hook-'));
});

afterEach(() => rmSync(folder, { recursive: true }));

function reply(contextTokens: number): object {
  return { type: 'assistant', message: { usage: { cache_read_input_tokens: contextTokens } } };
}

function runHook(entries: object[] | null) {
  const transcript = join(folder, 'session.jsonl');
  if (entries) writeFileSync(transcript, entries.map((entry) => JSON.stringify(entry)).join('\n'));

  return spawnSync('sh', ['-c', COMMAND], {
    input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', transcript_path: transcript }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: resolve('.') },
    encoding: 'utf8',
  });
}

describe.skipIf(process.platform === 'win32')(
  'the context size hook, as the settings run it',
  () => {
    it('warns the user and the orchestrator past the threshold', () => {
      const { status, stdout } = runHook([START, reply(150_000)]);
      const output = JSON.parse(stdout);

      expect(status).toBe(0);
      expect(output.systemMessage).toContain('150k');
      expect(output.hookSpecificOutput).toMatchObject({
        hookEventName: 'UserPromptSubmit',
        additionalContext: expect.stringContaining('Tell the user'),
      });
    });

    it('is silent just under the threshold', () => {
      expect(runHook([START, reply(149_999)])).toMatchObject({ status: 0, stdout: '', stderr: '' });
    });

    it('is silent on the first message, before the transcript exists', () => {
      expect(runHook(null)).toMatchObject({ status: 0, stdout: '', stderr: '' });
    });
  },
);
