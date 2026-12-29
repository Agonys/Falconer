/** The commit-msg hook (.githooks/commit-msg): stops a commit whose message breaks the rules. */
import { readFileSync } from 'node:fs';
import { checkCommitMessage } from './checkCommitMessage.mts';

/** Claude Code sets it in the shells it opens. */
const isAgent = Boolean(process.env.CLAUDECODE);
const problem = checkCommitMessage(readFileSync(process.argv[2], 'utf8'), isAgent);

if (problem) {
  console.error(`Commit stopped: ${problem} (AGENTS.md, "Git workflow")`);
  process.exitCode = 1;
}
