import { type ChangeType, namesModel, readSubject } from './checkCommitMessage.mts';

export interface PullRequest {
  number: number;
  title: string;
  state: string;
  baseRefName: string;
  headRefName: string;
  /** From a fork: an outside contributor's. */
  isCrossRepository: boolean;
}

export interface MergePlan {
  version: string;
  /** The squash commit's on main. */
  subject: string;
  tickets: string;
}

/** What `pnpm merge-pr` would do with a pull request, or why it won't. */
export function planMerge(
  pullRequest: PullRequest,
  mainVersion: string,
  isMajor: boolean,
): MergePlan | string {
  const { number, title, state, baseRefName, isCrossRepository } = pullRequest;
  if (state !== 'OPEN') return `#${number} is ${state.toLowerCase()}.`;
  if (baseRefName !== 'main') return `#${number} goes into ${baseRefName}, not main.`;
  if (isCrossRepository) {
    return `#${number} is an outside contributor's: it needs the maintainer's review, on GitHub.`;
  }

  const subject = readSubject(title);
  if (!subject)
    return `The title isn't \`type: [FAL-n] what the player or developer gets\`: ${title}`;
  if (namesModel(title)) return `The title names a model, only branch commits do: ${title}`;

  return {
    version: nextVersion(mainVersion, isMajor ? 'major' : subject.type),
    subject: `${title} (#${number})`,
    tickets: subject.tickets,
  };
}

function nextVersion(version: string, change: ChangeType | 'major'): string {
  const [major, minor, patch] = version.split('.').map(Number);
  if (change === 'major') return `${major + 1}.0.0`;

  return change === 'feat' ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;
}
