import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { canRebaseCleanly } from '@scripts/canRebaseCleanly.mts';
import { createTemporaryFolder } from '@tests/support/createTemporaryFolder';
import { describe, expect, it } from 'vitest';

describe('canRebaseCleanly', () => {
  /** A release branch changing `releaseFile`, and a fix on main after it changing `a`. */
  function createRepository(releaseFile: string) {
    const folder = createTemporaryFolder();
    const git = (...words: string[]) => {
      const author = ['-c', 'user.name=Test', '-c', 'user.email=test@example.com'];
      return spawnSync('git', [...author, ...words], { cwd: folder, encoding: 'utf8' }).stdout;
    };
    const commit = (file: string, text: string) => {
      writeFileSync(join(folder, file), text);
      git('add', file);
      git('commit', '--quiet', '-m', `${file} ${text}`);
    };
    git('init', '--quiet', '--initial-branch=main');
    commit('a', 'first');
    git('switch', '--quiet', '-c', 'release');
    commit(releaseFile, 'from the release');
    git('switch', '--quiet', 'main');
    commit('a', 'urgent');
    git('switch', '--quiet', 'release');

    return { folder, git, commit };
  }

  it('accepts a release branch that caught up without a conflict, and leaves it as it was', () => {
    const { folder, git } = createRepository('b');
    git('merge', '--quiet', '--no-edit', 'main');
    const head = git('rev-parse', 'HEAD');

    expect(canRebaseCleanly(folder, 'main')).toBe(true);
    expect(git('rev-parse', 'HEAD')).toBe(head);
    expect(git('worktree', 'list').trim().split('\n')).toHaveLength(1);
  });

  it('refuses one whose conflict was solved in a merge', () => {
    const { folder, git, commit } = createRepository('a');
    git('merge', '--quiet', 'main');
    commit('a', 'both');

    expect(canRebaseCleanly(folder, 'main')).toBe(false);
  });
});
