/**
 * Merges one of our own pull requests, only after the user's OK (AGENTS.md, "Git workflow"). Run
 * from a checkout of its branch with nothing uncommitted.
 *
 *   pnpm merge-pr <number>            only says what it would do; nothing changes
 *   pnpm merge-pr <number> --merge    does it
 *   --major                           a big restructure: the major version moves
 *
 * It goes by where the pull request goes (where the version is set, the changelog gets its lines):
 * - a branch into main: squashed, sets the version (feat: minor, any other: patch);
 * - a branch into `release/<version>`: squashed, the version stays;
 * - `release/<version>` into main: rebased, so each change stays a commit, sets the version once
 *   (minor if it holds a feat, else patch).
 *
 * It brings the branch up to date with its base, runs `pnpm check`, pushes, merges, then deletes
 * the branch. It stops at the first step that fails, and nothing reaches GitHub before the check
 * has passed. It never force-pushes.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { canRebaseCleanly } from './canRebaseCleanly.mts';
import { addRelease, CHANGELOG_FILE, type Release } from './changelog.mts';
import { type MergePlan, type PullRequest, planMerge, refusePullRequest } from './planMerge.mts';
import { isReleaseBranch } from './releaseBranch.mts';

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
  const refusal = refusePullRequest(pullRequest);
  if (refusal) throw new Error(refusal);

  run('git', 'fetch', '--quiet', 'origin');
  const { headRefName: branch, baseRefName: base } = pullRequest;
  const mainVersion = readVersion('origin/main');
  const facts = {
    mainVersion,
    baseVersion: readVersion(`origin/${base}`),
    headVersion: readVersion(pullRequest.headRefOid),
    subjects: readSubjects(`origin/${base}..${pullRequest.headRefOid}`),
    openIntoHead: isReleaseBranch(branch) ? readOpenPullRequests(branch) : [],
  };
  const plan = planMerge(pullRequest, facts, options.major);
  if (typeof plan === 'string') throw new Error(plan);

  const landing = plan.subject ? `as "${plan.subject}"` : 'commit by commit';
  const versions = plan.version ? `${mainVersion} → ${plan.version}` : 'unchanged';
  console.log(`${branch} → ${base} ${landing}, version ${versions}`);
  checkCheckout(branch, base, pullRequest.headRefOid);
  if (plan.method === 'rebase') checkRebase(branch);
  if (!options.merge) {
    console.log('It merges without conflicts. Nothing was changed: add --merge to do it.');
    return;
  }

  updateBranch(plan, mainVersion, base);
  run('pnpm', 'check');
  run('git', 'push', 'origin', `HEAD:${branch}`);
  const head = read('git', 'rev-parse', 'HEAD');
  const merge = ['pr', 'merge', number, `--${plan.method}`, '--admin', '--match-head-commit', head];
  if (plan.subject) merge.push('--subject', plan.subject);
  run('gh', ...merge);
  deleteBranch(branch, base);
}

function readVersion(commit: string): string {
  return JSON.parse(read('git', 'show', `${commit}:package.json`)).version;
}

function readSubjects(range: string): string[] {
  const subjects = read('git', 'log', '--no-merges', '--reverse', '--format=%s', range);

  return subjects ? subjects.split('\n') : [];
}

function readOpenPullRequests(base: string): number[] {
  const words = ['pr', 'list', '--base', base, '--state', 'open', '--json', 'number'];

  return (JSON.parse(read('gh', ...words)) as { number: number }[]).map(({ number }) => number);
}

/** Everything that can be refused is refused here, before anything changes. */
function checkCheckout(branch: string, base: string, pushedHead: string): void {
  const current = read('git', 'branch', '--show-current');
  if (current !== branch)
    throw new Error(`this checkout is on ${current || 'no branch'}, not ${branch}`);
  if (read('git', 'status', '--porcelain')) throw new Error('there are uncommitted changes');
  if (!succeeds('git', 'merge-base', '--is-ancestor', pushedHead, 'HEAD')) {
    throw new Error(`the pull request has commits this checkout lacks: pull ${branch} first`);
  }
  if (!succeeds('git', 'merge-tree', '--write-tree', 'HEAD', `origin/${base}`)) {
    throw new Error(
      `it conflicts with ${base}: merge origin/${base} into the branch by hand first`,
    );
  }
  if (base !== 'main') checkMainCommits(base);
}

/** A branch cut from a main newer than the release branch would squash main's commits into one. */
function checkMainCommits(base: string): void {
  const shared = read('git', 'merge-base', 'HEAD', 'origin/main');
  if (succeeds('git', 'merge-base', '--is-ancestor', shared, `origin/${base}`)) return;

  throw new Error(`the branch holds commits of main that ${base} lacks: bring ${base} up to date`);
}

function checkRebase(branch: string): void {
  if (canRebaseCleanly(ROOT, 'origin/main')) return;

  throw new Error(
    `${branch} can't be rebased onto main as it is (a conflict was solved in a merge). It has to ` +
      'be rebased and force-pushed, which needs the user’s yes: docs/packaging.md, "Release branches"',
  );
}

function updateBranch(plan: MergePlan, mainVersion: string, base: string): void {
  if (!succeeds('git', 'merge-base', '--is-ancestor', `origin/${base}`, 'HEAD')) {
    const subject = `build: ${plan.tickets} bring the branch up to date with ${base}`;
    run('git', 'merge', '--no-ff', '-m', subject, `origin/${base}`);
  }
  if (plan.version) commitVersion(plan, plan.version, mainVersion);
}

/** The version and its changelog lines, in one commit; nothing when both are there already. */
function commitVersion(
  { tickets, changes }: MergePlan,
  version: string,
  mainVersion: string,
): void {
  const text = readFileSync(PACKAGE_FILE, 'utf8');
  writeFileSync(PACKAGE_FILE, text.replace(/"version": "[^"]+"/, `"version": "${version}"`));
  const changelog = `${ROOT}/${CHANGELOG_FILE}`;
  const releases = JSON.parse(readFileSync(changelog, 'utf8')) as Release[];
  const updated = addRelease(releases, mainVersion, version, changes);
  writeFileSync(changelog, `${JSON.stringify(updated, null, 2)}\n`);

  const files = ['package.json', CHANGELOG_FILE];
  if (!read('git', 'status', '--porcelain', '--', ...files)) return;

  run('git', 'commit', '--quiet', '-m', `build: ${tickets} version ${version}`, ...files);
}

/** The merge is done: what fails here is only said. */
function deleteBranch(branch: string, base: string): void {
  succeeds('git', 'push', 'origin', '--delete', branch);
  succeeds('git', 'switch', '--quiet', '--detach');
  if (!succeeds('git', 'branch', '-D', branch)) console.log(`Delete the local ${branch} by hand.`);
  if (succeeds('git', 'fetch', '--quiet', 'origin', `${base}:${base}`)) return;

  console.log(`Local ${base} is checked out elsewhere: \`git pull\` there.`);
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
