import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { checkCommitMessage } from '@scripts/checkCommitMessage.mts';
import { createTemporaryFolder } from '@tests/support/createTemporaryFolder';
import { describe, expect, it } from 'vitest';

const BY_HAND = false;
const BY_AGENT = true;

describe('checkCommitMessage', () => {
  it.each([
    ['fix: [FAL-54] [app] did something', BY_HAND],
    ['fix: [FAL-54] [app] did something - Opus 5.6', BY_AGENT],
    [
      'feat: [FAL-1, FAL-2] [minimal mode] two things - Sonnet 5.6, Opus 5.6\n\nWhy it was done.',
      BY_AGENT,
    ],
    ["Merge branch 'main' into feat/FAL-1", BY_AGENT],
    ['Revert "feat: [FAL-1] a thing"', BY_AGENT],
    ['build: [FAL-1] a thing', BY_HAND],
    ['improve: [FAL-1] [regular mode] a thing', BY_HAND],
    ['docs: [FAL-1] a thing\n# Co-Authored-By: only a comment of git', BY_HAND],
  ])('takes %j', (message, isAgent) => {
    expect(checkCommitMessage(message, isAgent)).toBeNull();
  });

  it.each([
    ['no ticket', 'fix: did something', BY_HAND, 'FAL-n'],
    ['an unknown type', 'chore: [FAL-54] did something', BY_HAND, 'type'],
    ['an agent’s without its model', 'fix: [FAL-54] [app] did something', BY_AGENT, 'model'],
    [
      'a tool signature',
      'fix: [FAL-54] [app] did something\n\nCo-Authored-By: Some Tool <tool@example.com>',
      BY_HAND,
      'signatures',
    ],
    [
      'a tool signature on a merge',
      "Merge branch 'main'\n\nGenerated with [Some Tool]",
      BY_HAND,
      'signatures',
    ],
    ['a fix without its area', 'fix: [FAL-54] did something', BY_HAND, '[minimal mode]'],
    ['an improvement without its area', 'improve: [FAL-54] did something', BY_HAND, '[app]'],
    ['an unknown area', 'feat: [FAL-54] [hunt] did something', BY_HAND, '[minimal mode]'],
  ])('stops %s', (_name, message, isAgent, reason) => {
    expect(checkCommitMessage(message, isAgent)).toContain(reason);
  });
});

describe.skipIf(process.platform === 'win32')('the commit-msg hook, as git runs it', () => {
  function commit(message: string) {
    const folder = createTemporaryFolder();
    const git = (...words: string[]) =>
      spawnSync('git', words, { cwd: folder, encoding: 'utf8', env: cleanEnvironment() });
    git('init', '--quiet');
    git('config', 'core.hooksPath', resolve('.githooks'));
    const author = ['-c', 'user.name=Test', '-c', 'user.email=test@example.com'];
    const result = git(...author, 'commit', '--quiet', '--allow-empty', '-m', message);

    return result;
  }

  /** Without the variables a surrounding git or agent sets. */
  function cleanEnvironment(): NodeJS.ProcessEnv {
    const kept = Object.entries(process.env).filter(([name]) => !/^(GIT_|CLAUDECODE$)/.test(name));

    return Object.fromEntries(kept);
  }

  it('stops a wrong message and says why', () => {
    const { status, stderr } = commit('did something');

    expect(status).not.toBe(0);
    expect(stderr).toContain('FAL-n');
  });

  it('lets a right one through', () => {
    expect(commit('fix: [FAL-54] [app] did something').status).toBe(0);
  });
});
