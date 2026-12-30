import { type Change, readChanges } from './changelog.mts';
import {
  type ChangeType,
  checkSubject,
  namesModel,
  readSubject,
  type Subject,
} from './checkCommitMessage.mts';
import { isReleaseBranch } from './releaseBranch.mts';

export interface PullRequest {
  number: number;
  title: string;
  state: string;
  baseRefName: string;
  headRefName: string;
  /** From a fork: an outside contributor's. */
  isCrossRepository: boolean;
}

export interface BranchFacts {
  mainVersion: string;
  /** `package.json`'s on the branch it goes into, and on its own. */
  baseVersion: string;
  headVersion: string;
  /** Its commits' that the base lacks, merges left out. */
  subjects: string[];
  /** Open pull requests into its own branch. */
  openIntoHead: number[];
}

export interface MergePlan {
  /** A release branch is rebased, so each of its commits stays one on main. */
  method: 'squash' | 'rebase';
  /** What `package.json` gets, or null when the version stays. */
  version: string | null;
  /** The squash commit's; a rebase merge makes none. */
  subject: string | null;
  tickets: string;
  /** The changelog's lines for `version`; none when the version stays. */
  changes: Change[];
}

/** What `pnpm merge-pr` would do with a pull request, or why it won't. */
export function planMerge(
  pullRequest: PullRequest,
  facts: BranchFacts,
  isMajor: boolean,
): MergePlan | string {
  const refusal = refusePullRequest(pullRequest);
  if (refusal) return refusal;

  const { number, baseRefName, headRefName } = pullRequest;
  const isIntoRelease = isReleaseBranch(baseRefName);
  if (isReleaseBranch(headRefName)) {
    if (isIntoRelease) return `#${number}: a release branch goes into main only.`;
    return planRelease(facts, isMajor);
  }

  return planChange(pullRequest, facts, isMajor);
}

/** What rules a pull request out before its branches are read: a fork's aren't fetched. */
export function refusePullRequest(pullRequest: PullRequest): string | null {
  const { number, state, baseRefName, isCrossRepository } = pullRequest;
  if (state !== 'OPEN') return `#${number} is ${state.toLowerCase()}.`;
  if (baseRefName !== 'main' && !isReleaseBranch(baseRefName)) {
    return `#${number} goes into ${baseRefName}, not main or a release branch.`;
  }
  if (isCrossRepository) {
    return `#${number} is an outside contributor's: it needs the maintainer's review, on GitHub.`;
  }

  return null;
}

/** One feature or fix, squashed into main or into a release branch. */
function planChange(
  { number, title, baseRefName }: PullRequest,
  { mainVersion, baseVersion, headVersion }: BranchFacts,
  isMajor: boolean,
): MergePlan | string {
  const problem = checkSubject(title);
  const subject = readSubject(title);
  if (problem || !subject) return `The title can't go to ${baseRefName}: ${title}\n${problem}`;
  if (namesModel(title)) return `The title names a model, only branch commits do: ${title}`;

  const plan = {
    method: 'squash' as const,
    subject: `${title} (#${number})`,
    tickets: subject.tickets,
  };
  if (baseRefName === 'main') {
    const version = nextVersion(mainVersion, isMajor ? 'major' : subject.type);

    return { ...plan, version, changes: readChanges([title]) };
  }
  if (isMajor) return `--major goes on the release's own pull request into main.`;
  if (headVersion !== baseVersion) {
    return `The branch moves the version (${baseVersion} → ${headVersion}), which ${baseRefName} must not.`;
  }

  return { ...plan, version: null, changes: [] };
}

/** A release branch into main: one version step for all it holds. */
function planRelease(
  { mainVersion, subjects, openIntoHead }: BranchFacts,
  isMajor: boolean,
): MergePlan | string {
  if (openIntoHead.length) {
    const numbers = openIntoHead.map((number) => `#${number}`).join(', ');
    return `Still open into the release branch: ${numbers}. Merge or retarget them first.`;
  }
  if (!subjects.length) return 'The release branch holds no change.';

  const changes: Subject[] = [];
  for (const line of subjects) {
    const subject = readSubject(line);
    // Each lands on main as it is, and the changelog reads it.
    if (!subject || checkSubject(line) || namesModel(line))
      return `This commit's subject can't go to main: ${line}`;
    changes.push(subject);
  }

  const hasFeature = changes.some(({ type }) => type === 'feat');
  const change = hasFeature ? 'feat' : 'fix';

  return {
    method: 'rebase',
    version: nextVersion(mainVersion, isMajor ? 'major' : change),
    subject: null,
    tickets: joinTickets(changes),
    changes: readChanges(subjects),
  };
}

/** `[FAL-1, FAL-2]` and `[FAL-2]` give `[FAL-1, FAL-2]`. */
function joinTickets(changes: Subject[]): string {
  const tickets = changes.flatMap((change) => change.tickets.slice(1, -1).split(', '));

  return `[${[...new Set(tickets)].join(', ')}]`;
}

function nextVersion(version: string, change: ChangeType | 'major'): string {
  const [major, minor, patch] = version.split('.').map(Number);
  if (change === 'major') return `${major + 1}.0.0`;

  return change === 'feat' ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;
}
