/**
 * The changelog's lines: from commit subjects into `src/shared/changelog/changelog.json`, and from
 * there into GitHub's release notes (docs/updates.md, "Changelog"). No imports beyond the
 * scripts' own: the publish jobs run it with nothing installed.
 */
import type {
  ChangelogChange as Change,
  ChangelogRelease as Release,
} from '../src/shared/changelog/ChangelogRelease.ts';
import { readSubject } from './checkCommitMessage.mts';

export const CHANGELOG_FILE = 'src/shared/changelog/changelog.json';

export type { Change, Release };

/** What `pnpm merge-pr` commits by itself is no change. */
const OWN_COMMIT = /^(?:version \d+\.\d+\.\d+$|bring the branch up to date with )/;
const PULL_REQUEST_NUMBER = / \(#\d+\)$/;
const SECTIONS = [
  { title: 'Features', types: ['feat'] },
  { title: 'Improvements', types: ['improve'] },
  { title: 'Fixes', types: ['fix'] },
  { title: 'Misc', types: ['docs', 'build'] },
];

/** One line per commit that is a change. */
export function readChanges(subjects: string[]): Change[] {
  return subjects.flatMap((line) => {
    const subject = readSubject(line.replace(PULL_REQUEST_NUMBER, ''));
    if (!subject || OWN_COMMIT.test(subject.text)) return [];

    const { type, area, text } = subject;

    return [{ type, ...(area && { area }), text }];
  });
}

/** `1.2.3` against `1.10.0`: below zero when the first is older. A `-test.n` ending is ignored. */
export function compareVersions(first: string, second: string): number {
  const read = (version: string) => version.split('-')[0].split('.').map(Number);
  const [left, right] = [read(first), read(second)];

  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

/**
 * The changelog with `version` on top of what `main` has released. Entries past `mainVersion` are
 * from an earlier try that didn't merge: they go.
 */
export function addRelease(
  releases: Release[],
  mainVersion: string,
  version: string,
  changes: Change[],
): Release[] {
  const released = releases.filter((release) => compareVersions(release.version, mainVersion) <= 0);

  return [{ version, changes }, ...released];
}

/**
 * The release notes of `version`: every version since the last release published before it, or
 * null when the changelog has none.
 */
export function formatReleaseNotes(
  releases: Release[],
  version: string,
  publishedTags: string[],
): string | null {
  const [previous] = publishedTags
    .filter((tag) => !tag.includes('-'))
    .map((tag) => tag.slice(1))
    .filter((released) => compareVersions(released, version) < 0)
    .sort((first, second) => compareVersions(second, first));
  const included = releases.filter(
    (release) =>
      compareVersions(release.version, version) <= 0 &&
      (!previous || compareVersions(release.version, previous) > 0),
  );

  return included.map(formatRelease).join('\n\n') || null;
}

function formatRelease({ version, changes }: Release): string {
  const sections = SECTIONS.flatMap(({ title, types }) => {
    const lines = changes
      .filter(({ type }) => types.includes(type))
      .map(({ area, text }) => (area ? `- [${area}]: ${text}` : `- ${text}`));

    return lines.length ? [`### ${title}\n\n${lines.join('\n')}`] : [];
  });

  return [`## ${version}`, ...sections].join('\n\n');
}
