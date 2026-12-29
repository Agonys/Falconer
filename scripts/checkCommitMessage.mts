/**
 * What is wrong with a commit's message, or null: the rules of AGENTS.md's "Git workflow". Read by
 * the commit-msg hook (.githooks/) and, for a pull request's title, by `pnpm merge-pr`.
 */
const SUBJECT = /^(feat|fix|docs|build): (\[FAL-\d+(?:, FAL-\d+)*\]) (.+)$/;
/** Several models are comma-separated: ` - Sonnet 5.6, Opus 5.6`. */
const MODELS = / - [A-Z][\w-]* \d[\w.-]*(?:, [A-Z][\w-]* \d[\w.-]*)*$/;
/** What git writes by itself, or will fold into another commit. */
const GIT_OWN_SUBJECT = /^(?:Merge |Revert "|fixup! |squash! |amend! )/;
const TOOL_SIGNATURE = /^\s*co-authored-by:|generated with \[?[A-Z]/im;
const SCISSORS = /^# -+ >8 -+$/m;

export type ChangeType = 'feat' | 'fix' | 'docs' | 'build';

export interface Subject {
  type: ChangeType;
  tickets: string;
  text: string;
}

export function readSubject(subject: string): Subject | null {
  const match = SUBJECT.exec(subject);
  if (!match) return null;

  return { type: match[1] as ChangeType, tickets: match[2], text: match[3] };
}

export function namesModel(subject: string): boolean {
  return MODELS.test(subject);
}

/** `isAgent`: an agent makes the commit, which then names its model. */
export function checkCommitMessage(message: string, isAgent: boolean): string | null {
  const text = dropComments(message);
  if (TOOL_SIGNATURE.test(text)) {
    return 'No tool signatures: remove the "Co-Authored-By" or "Generated with" line.';
  }

  const [subject] = text.split('\n');
  if (!subject || GIT_OWN_SUBJECT.test(subject)) return null;
  if (!readSubject(subject)) {
    return 'The subject is `type: [FAL-n] what the player or developer gets`, the type one of feat, fix, docs, build.';
  }
  if (isAgent && !namesModel(subject)) {
    return 'An agent’s commit ends with its model: `fix: [FAL-54] did something - Opus 5.6`.';
  }

  return null;
}

function dropComments(message: string): string {
  return message
    .split(SCISSORS)[0]
    .replace(/^#.*\n?/gm, '')
    .trim();
}
