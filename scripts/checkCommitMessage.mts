/**
 * What is wrong with a commit's message, or null: the rules of AGENTS.md's "Git workflow". Read by
 * the commit-msg hook (.githooks/) and, for a pull request's title, by `pnpm merge-pr`.
 */
const SUBJECT =
  /^(feat|improve|fix|docs|build): (\[FAL-\d+(?:, FAL-\d+)*\]) (?:\[([^\]]*)\] )?(.+)$/;
/**
 * Where the player sees the change. `app`: the app itself (window, Settings, Insight, updates,
 * notifications), or both modes.
 */
export const AREAS = ['app', 'minimal mode', 'regular mode'];
/** The types whose lines the player reads, in the app's changelog. */
const PLAYER_TYPES = ['feat', 'improve', 'fix'];
/** Several models are comma-separated: ` - Sonnet 5.6, Opus 5.6`. */
const MODELS = / - [A-Z][\w-]* \d[\w.-]*(?:, [A-Z][\w-]* \d[\w.-]*)*$/;
/** What git writes by itself, or will fold into another commit. */
const GIT_OWN_SUBJECT = /^(?:Merge |Revert "|fixup! |squash! |amend! )/;
const TOOL_SIGNATURE = /^\s*co-authored-by:|generated with \[?[A-Z]/im;
const SCISSORS = /^# -+ >8 -+$/m;

export type ChangeType = 'feat' | 'improve' | 'fix' | 'docs' | 'build';

export interface Subject {
  type: ChangeType;
  tickets: string;
  /** The `[area]` tag, or null when there is none. */
  area: string | null;
  text: string;
}

export function readSubject(subject: string): Subject | null {
  const match = SUBJECT.exec(subject);
  if (!match) return null;

  const [, type, tickets, area = null, text] = match;

  return { type: type as ChangeType, tickets, area, text };
}

/** What is wrong with a subject, its model aside, or null. */
export function checkSubject(subject: string): string | null {
  const parts = readSubject(subject);
  if (!parts) {
    return 'The subject is `type: [FAL-n] [area] what the player or developer gets`, the type one of feat, improve, fix, docs, build.';
  }

  const { type, area } = parts;
  const isMissing = area === null && PLAYER_TYPES.includes(type);
  if (isMissing || (area !== null && !AREAS.includes(area))) {
    const tags = AREAS.map((name) => `[${name}]`).join(', ');

    return `A feat, improve or fix names its area after the ticket, one of ${tags}: \`fix: [FAL-54] [app] did something\`.`;
  }

  return null;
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
  const problem = checkSubject(subject);
  if (problem) return problem;
  if (isAgent && !namesModel(subject)) {
    return 'An agent’s commit ends with its model: `fix: [FAL-54] [app] did something - Opus 5.6`.';
  }

  return null;
}

function dropComments(message: string): string {
  return message
    .split(SCISSORS)[0]
    .replace(/^#.*\n?/gm, '')
    .trim();
}
