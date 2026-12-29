import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Whether the checkout's HEAD can be rebased onto `base` without help and ends up as a merge of
 * the two would: what GitHub's "rebase and merge" needs. It replays the commits, merges left out,
 * in a worktree of its own that is removed again, so a conflict solved only in a merge commit is
 * found before anything is pushed.
 */
export function canRebaseCleanly(root: string, base: string): boolean {
  const git = (cwd: string, ...words: string[]) =>
    spawnSync('git', words, { cwd, encoding: 'utf8' });
  const merged = git(root, 'merge-tree', '--write-tree', 'HEAD', base);
  if (merged.status !== 0) return false;

  const folder = mkdtempSync(join(tmpdir(), 'falconer-rebase-'));
  try {
    if (git(root, 'worktree', 'add', '--quiet', '--detach', folder, 'HEAD').status !== 0) {
      throw new Error('could not make a worktree to try the rebase in');
    }
    // Its commits are thrown away: any name will do (CI has none), unsigned.
    const settings = [
      'user.name=rehearsal',
      'user.email=rehearsal@localhost',
      'commit.gpgsign=false',
      'rerere.enabled=false',
    ].flatMap((setting) => ['-c', setting]);
    const rebase = [...settings, 'rebase', '--no-rebase-merges'];
    // `--no-update-refs`: a user's `rebase.updateRefs` would move real branches.
    if (git(folder, ...rebase, '--no-update-refs', '--no-autosquash', base).status !== 0) {
      return false;
    }

    const tree = git(folder, 'rev-parse', 'HEAD^{tree}').stdout.trim();
    return tree === merged.stdout.split('\n')[0];
  } finally {
    git(root, 'worktree', 'remove', '--force', folder);
    rmSync(folder, { recursive: true, force: true });
  }
}
