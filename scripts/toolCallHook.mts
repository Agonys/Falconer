/**
 * The PreToolUse hook for Bash and Read in .claude/settings.json: refuses, or asks the user about,
 * what scripts/checkToolCall.mts names, with the reason and what to do instead.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkToolCall } from './checkToolCall.mts';

const call = JSON.parse(readFileSync(0, 'utf8')) as {
  tool_name: string;
  tool_input: unknown;
  cwd: string;
};
const verdict = checkToolCall({
  toolName: call.tool_name,
  toolInput: call.tool_input,
  isAtRoot: existsSync(join(call.cwd, '.git')),
});

if (verdict) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: verdict.decision,
        permissionDecisionReason: verdict.reason,
      },
    }),
  );
}
