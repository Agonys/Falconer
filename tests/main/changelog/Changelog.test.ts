import { Changelog } from '@main/changelog/Changelog';
import type { SeenChangelog } from '@main/changelog/SeenChangelog';
import type { ChangelogRelease } from '@shared/changelog/ChangelogRelease';
import { describe, expect, it } from 'vitest';

const release = (version: string, type = 'fix'): ChangelogRelease => ({
  version,
  changes: [{ type, text: `change of ${version}` }],
});

const RELEASES = [
  release('0.11.0', 'feat'),
  release('0.10.1', 'build'),
  release('0.10.0'),
  release('0.9.0'),
];

function start(runningVersion: string, seen: string | null, hasRunBefore = true) {
  let stored: SeenChangelog = { version: seen };
  const store = {
    load: () => stored,
    save: (value: SeenChangelog) => {
      stored = value;
    },
  };
  const changelog = new Changelog({ releases: RELEASES, runningVersion, store, hasRunBefore });
  const unseen = () => changelog.unseen.map(({ version }) => version);

  return { changelog, unseen, seen: () => stored.version };
}

describe('Changelog', () => {
  it('shows every version skipped since the one seen, without Misc', () => {
    expect(start('0.11.0', '0.9.0').unseen()).toEqual(['0.11.0', '0.10.0']);
  });

  it('shows improvements', () => {
    const store = { load: () => ({ version: '0.1.0' }), save: () => {} };
    const releases = [release('0.1.1', 'improve')];
    const changelog = new Changelog({
      releases,
      runningVersion: '0.1.1',
      store,
      hasRunBefore: true,
    });

    expect(changelog.unseen).toEqual(releases);
  });

  it('shows nothing on a first install, and nothing of it later', () => {
    const first = start('0.10.0', null, false);

    expect(first.unseen()).toEqual([]);
    expect(start('0.11.0', first.seen()).unseen()).toEqual(['0.11.0']);
  });

  it('shows only the newest to a player from before the changelog', () => {
    expect(start('0.11.0', null).unseen()).toEqual(['0.11.0']);
  });

  it('shows it again until it is closed', () => {
    const { changelog, seen } = start('0.11.0', '0.10.0');

    expect(seen()).toBe('0.10.0');
    changelog.markSeen();
    expect(changelog.unseen).toEqual([]);
    expect(seen()).toBe('0.11.0');
  });

  it('counts an update with only Misc as seen', () => {
    const { unseen, seen } = start('0.10.1', '0.10.0');

    expect(unseen()).toEqual([]);
    expect(seen()).toBe('0.10.1');
  });

  it('takes a test build as its version, and a downgrade forgets nothing', () => {
    expect(start('0.11.0-test.2', '0.10.0').unseen()).toEqual(['0.11.0']);
    expect(start('0.10.0', '0.11.0').seen()).toBe('0.11.0');
  });

  it('lists every version up to the running one', () => {
    const versions = start('0.10.1', null).changelog.all.map(({ version }) => version);

    expect(versions).toEqual(['0.10.0', '0.9.0']);
  });
});
