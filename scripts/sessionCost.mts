/**
 * What a session cost, above all its first prompt before the first change to the repo, read from its
 * transcript. A developer tool for measuring whether the docs and the folder layout let an agent
 * start cheaply; only numbers are printed, never what was said.
 *
 *   pnpm session-cost <session id or path to the .jsonl>
 *   pnpm session-cost --list                           the sessions of this project
 *
 * Sessions are in ~/.claude/projects/<this folder, with / and . as ->/<id>.jsonl; --repo <path> for a
 * worktree. Compare sessions that
 * start from one task each; a session that mixes tasks says little. Cache reads are left out on
 * purpose: they repeat the whole context on every call and grow with the length of the session.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { measureSession, type PhaseCost } from './measureSession.mts';

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { list: { type: 'boolean', default: false }, repo: { type: 'string' } },
});

const repoRoot = resolve(options.repo ?? process.cwd());
const sessionsFolder = join(homedir(), '.claude', 'projects', repoRoot.replaceAll(/[/.]/g, '-'));

if (options.list) {
  listSessions();
} else if (positionals.length === 1) {
  printSession(findSessionFile(positionals[0]));
} else {
  console.error('Usage: pnpm session-cost <session id or path>   |   pnpm session-cost --list');
  process.exitCode = 1;
}

function findSessionFile(idOrPath: string): string {
  if (existsSync(idOrPath)) return idOrPath;

  const inFolder = join(sessionsFolder, `${idOrPath}.jsonl`);
  if (existsSync(inFolder)) return inFolder;

  throw new Error(`No session ${idOrPath} (looked in ${sessionsFolder})`);
}

function listSessions(): void {
  const files = readdirSync(sessionsFolder).filter((name) => name.endsWith('.jsonl'));
  for (const name of files) {
    const kilobytes = Math.round(statSync(join(sessionsFolder, name)).size / 1024);
    console.log(`${name.replace('.jsonl', '')}  ${kilobytes} KB`);
  }
}

function printSession(file: string): void {
  const lines = readFileSync(file, 'utf8').split('\n');
  const cost = measureSession(lines, repoRoot);
  console.log(`${file}`);
  console.log(`human prompts in the session: ${cost.prompts} (the first one is measured apart)`);
  console.log(`floor (first call's input and cache writes): ${format(cost.floorTokens)} tokens`);
  console.log('');
  console.log(
    cost.beforeFirstChange
      ? describePhase('before the first change to the repo', cost.beforeFirstChange)
      : 'the first prompt never changed the repo',
  );
  console.log(describePhase('the whole first prompt', cost.firstPrompt));
  console.log(describePhase('the whole session', cost.wholeSession));
}

function describePhase(label: string, phase: PhaseCost): string {
  const reads = `${phase.reads} reads, ${phase.docReads} of them docs`;
  const tokens = `${format(phase.newInputTokens)} tokens in over the floor`;

  return `${label}: ${phase.calls} calls, ${reads}, ${tokens}, ${format(phase.outputTokens)} out`;
}

function format(count: number): string {
  return count.toLocaleString('en');
}
