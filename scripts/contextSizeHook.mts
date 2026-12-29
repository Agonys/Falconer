/**
 * The UserPromptSubmit hook in .claude/settings.json: when an orchestrator thread has grown too
 * large, shows the user a warning and tells the orchestrator to pass it on.
 */
import { existsSync, readFileSync } from 'node:fs';
import { checkContextSize } from './checkContextSize.mts';

const call = JSON.parse(readFileSync(0, 'utf8')) as { transcript_path: string };
const warning = checkContextSize(readTranscript(call.transcript_path));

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

/** No lines on a session's first message: Claude Code hasn't written its transcript yet. */
function readTranscript(path: string): string[] {
  return existsSync(path) ? readFileSync(path, 'utf8').split('\n') : [];
}
