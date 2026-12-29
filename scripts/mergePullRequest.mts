/**
 * Squash-merges one of our own pull requests into main, only after the user's OK (AGENTS.md, "Git
 * workflow"). Run from a checkout of its branch with nothing uncommitted.
 *
 *   pnpm merge-pr <number>            only says what it would do; nothing changes
 *   pnpm merge-pr <number> --merge    does it
 *   --major                           a big restructure: the major version moves
 *
 * It brings the branch up to date with main, sets the version (feat: minor, any other: patch),
 * runs `pnpm check`, pushes, merges, then deletes the branch. It stops at the first step that
 * fails, and nothing reaches GitHub before the check has passed.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { type MergePlan, type PullRequest, planMerge } from './planMerge.mts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PACKAGE_FILE = `${ROOT}/package.json`;
const FIELDS = 'number,title,state,baseRefName,headRefName,headRefOid,isCrossRepository';
/** The script's own commits are no agent's: the commit check asks them for no model. */
const { CLAUDECODE: _agent, ...ENVIRONMENT } = process.env;

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    merge: { type: 'boolean', default: false },
    major: { type: 'boolean', default: false },
  },
});

try {
  mergePullRequest(positionals[0]);
} catch (error) {
  console.error(`Stopped: ${(error as Error).message}`);
  process.exitCode = 1;
}

function mergePullRequest(number: string | undefined): void {
  if (!number || !/^\d+$/.test(number)) throw new Error('usage: pnpm merge-pr <number> [--merge]');

  const pullRequest = JSON.parse(
    read('gh', 'pr', 'view', number, '--json', FIELDS),
  ) as PullRequest & {
    headRefOid: string;
  };
  run('git', 'fetch', '--quiet', 'origin');
  const mainPackage = JSON.parse(read('git', 'show', 'origin/main:package.json'));
  const plan = planMerge(pullRequest, mainPackage.version, options.major);
  if (typeof plan === 'string') throw new Error(plan);

  const branch = pullRequest.headRefName;
  console.log(
    `${branch} → main as "${plan.subject}", version ${mainPackage.version} → ${plan.version}`,
  );
  checkCheckout(branch, pullRequest.headRefOid);
  if (!options.merge) {
    console.log('It merges without conflicts. Nothing was changed: add --merge to do it.');
    return;
  }

  updateBranch(plan);
  run('pnpm', 'check');
  run('git', 'push', 'origin', `HEAD:${branch}`);
  const head = read('git', 'rev-parse', 'HEAD');
  const merge = ['pr', 'merge', number, '--squash', '--admin', '--match-head-commit', head];
  run('gh', ...merge, '--subject', plan.subject);
  deleteBranch(branch);
}

/** Everything that can be refused is refused here, before anything changes. */
function checkCheckout(branch: string, pushedHead: string): void {
  const current = read('git', 'branch', '--show-current');
  if (current !== branch)
    throw new Error(`this checkout is on ${current || 'no branch'}, not ${branch}`);
  if (read('git', 'status', '--porcelain')) throw new Error('there are uncommitted changes');
  if (!succeeds('git', 'merge-base', '--is-ancestor', pushedHead, 'HEAD')) {
    throw new Error(`the pull request has commits this checkout lacks: pull ${branch} first`);
  }
  if (!succeeds('git', 'merge-tree', '--write-tree', 'HEAD', 'origin/main')) {
    throw new Error('it conflicts with main: merge origin/main into the branch by hand first');
  }
}

function updateBranch({ version, tickets }: MergePlan): void {
  if (!succeeds('git', 'merge-base', '--is-ancestor', 'origin/main', 'HEAD')) {
    const subject = `build: ${tickets} bring the branch up to date with main`;
    run('git', 'merge', '--no-ff', '-m', subject, 'origin/main');
  }

  const text = readFileSync(PACKAGE_FILE, 'utf8');
  if (JSON.parse(text).version === version) return;

  writeFileSync(PACKAGE_FILE, text.replace(/"version": "[^"]+"/, `"version": "${version}"`));
  run('git', 'commit', '--quiet', '-m', `build: ${tickets} version ${version}`, 'package.json');
}

/** The merge is done: what fails here is only said. */
function deleteBranch(branch: string): void {
  succeeds('git', 'push', 'origin', '--delete', branch);
  succeeds('git', 'switch', '--quiet', '--detach');
  if (!succeeds('git', 'branch', '-D', branch)) console.log(`Delete the local ${branch} by hand.`);
  if (succeeds('git', 'fetch', '--quiet', 'origin', 'main:main')) return;

  console.log('Local main is checked out elsewhere: `git pull` there.');
}

function read(command: string, ...words: string[]): string {
  return execFileSync(command, words, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function run(command: string, ...words: string[]): void {
  execFileSync(command, words, { cwd: ROOT, stdio: 'inherit', env: ENVIRONMENT });
}

function succeeds(command: string, ...words: string[]): boolean {
  return spawnSync(command, words, { cwd: ROOT, env: ENVIRONMENT }).status === 0;
}
