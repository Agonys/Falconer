import { readFileSync } from 'node:fs';
import {
  addRelease,
  compareVersions,
  formatReleaseNotes,
  type Release,
  readChanges,
} from '@scripts/changelog.mts';
import releases from '@shared/changelog/changelog.json';
import { describe, expect, it } from 'vitest';

const release = (version: string, type = 'fix', area?: string): Release => ({
  version,
  changes: [{ type, ...(area && { area }), text: `change of ${version}` }],
});

describe('readChanges', () => {
  it('takes the type, the area and the line, without ticket, number or model', () => {
    const subjects = [
      'feat: [FAL-1, FAL-2] [minimal mode] added sorting (#13)',
      'build: [FAL-3] tests share helpers',
    ];

    expect(readChanges(subjects)).toEqual([
      { type: 'feat', area: 'minimal mode', text: 'added sorting' },
      { type: 'build', text: 'tests share helpers' },
    ]);
  });

  it('leaves out what merge-pr commits by itself', () => {
    const subjects = [
      'build: [FAL-1] version 0.95.0',
      'build: [FAL-1] bring the branch up to date with main',
    ];

    expect(readChanges(subjects)).toEqual([]);
  });
});

describe('addRelease', () => {
  it('puts the version on top of what main released, without an earlier try', () => {
    const releases = [release('0.95.0'), release('0.94.1')];
    const { changes } = release('0.94.2');

    expect(addRelease(releases, '0.94.1', '0.94.2', changes)).toEqual([
      release('0.94.2'),
      release('0.94.1'),
    ]);
  });
});

describe('formatReleaseNotes', () => {
  const releases = [
    release('0.11.0', 'feat', 'app'),
    release('0.10.0', 'fix'),
    release('0.9.1', 'build'),
    release('0.9.0', 'feat'),
  ];

  it('holds every version since the release published before, skipped ones too', () => {
    const notes = formatReleaseNotes(releases, '0.11.0', ['v0.9.0', 'v0.11.0-test.1']);

    expect(notes).toBe(
      [
        '## 0.11.0\n\n### Features\n\n- [app]: change of 0.11.0',
        '## 0.10.0\n\n### Fixes\n\n- change of 0.10.0',
        '## 0.9.1\n\n### Misc\n\n- change of 0.9.1',
      ].join('\n\n'),
    );
  });

  it('lists improvements between features and fixes', () => {
    const changes = ['fix', 'improve', 'feat'].map((type) => ({ type, text: type }));
    const notes = formatReleaseNotes([{ version: '0.11.0', changes }], '0.11.0', []);

    expect(notes).toMatch(/Features[\s\S]*Improvements[\s\S]*Fixes/);
  });

  it('stops at the version released, for a test build too', () => {
    const notes = formatReleaseNotes(releases, '0.10.0-test.4', ['v0.9.1']);

    expect(notes).toContain('## 0.10.0');
    expect(notes).not.toContain('0.11.0');
  });

  it('gives none when nothing is new', () => {
    expect(formatReleaseNotes(releases, '0.11.0', ['v0.11.0', 'v0.10.0'])).toContain('0.11.0');
    expect(formatReleaseNotes(releases, '0.12.0', ['v0.11.0'])).toBeNull();
  });
});

describe('changelog.json', () => {
  it('is newest first, and not ahead of package.json', () => {
    const versions = releases.map(({ version }) => version);

    expect(versions).toEqual([...versions].sort((first, second) => compareVersions(second, first)));
    const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

    expect(compareVersions(versions[0], version)).toBeLessThanOrEqual(0);
  });
});
