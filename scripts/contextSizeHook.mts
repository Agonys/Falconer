/**
 * The UserPromptSubmit hook in .claude/settings.json: when an orchestrator thread has grown too
 * large, shows the user a warning and tells the orchestrator to pass it on.
 */
import { readFileSync } from 'node:fs';
import { checkContextSize } from './checkContextSize.mts';

const call = JSON.parse(readFileSync(0, 'utf8')) as { transcript_path: string };
const warning = checkContextSize(readFileSync(call.transcript_path, 'utf8').split('\n'));

if (warning) {
  console.log(
    JSON.stringify({
      systemMessage: warning,
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: `${warning} Tell the user this in one line at the end of your reply.`,
      },
    }),
  );
}
