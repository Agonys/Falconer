import { Logger } from '@main/logging/Logger';
import type { JsonFileStore } from '@main/stores/JsonFileStore';
import type { ChangelogRelease } from '@shared/changelog/ChangelogRelease';
import { compareVersions } from './compareVersions';
import type { SeenChangelog } from './SeenChangelog';

/** The types the app shows; the rest is only in GitHub's release notes. */
const PLAYER_TYPES = ['feat', 'improve', 'fix'];

export interface ChangelogSetup {
  releases: ChangelogRelease[];
  runningVersion: string;
  store: Pick<JsonFileStore<SeenChangelog>, 'load' | 'save'>;
  /** The app ran with this data folder before: an update, not a first install. */
  hasRunBefore: boolean;
}

/** What changed, for the player: everything, and what is new since the version they had. */
export class Changelog {
  /** Newest first, up to the running version. */
  private readonly releases: ChangelogRelease[];
  private readonly store: ChangelogSetup['store'];
  private seenVersion: string | null;
  private unseenReleases: ChangelogRelease[];

  constructor({ releases, runningVersion, store, hasRunBefore }: ChangelogSetup) {
    this.releases = releases
      .filter((release) => compareVersions(release.version, runningVersion) <= 0)
      .sort((first, second) => compareVersions(second.version, first.version));
    this.store = store;
    this.seenVersion = store.load().version;
    this.unseenReleases = keepPlayerChanges(this.findUnseen(hasRunBefore));
    // Nothing to show: a first install, or an update with nothing for the player.
    if (!this.unseenReleases.length) this.markSeen();
  }

  get all(): ChangelogRelease[] {
    return keepPlayerChanges(this.releases);
  }

  get unseen(): ChangelogRelease[] {
    return this.unseenReleases;
  }

  markSeen(): void {
    this.unseenReleases = [];
    const [newest] = this.releases;
    if (!newest) return;
    // A downgrade keeps the newer one: updating again shows nothing twice.
    if (this.seenVersion && compareVersions(newest.version, this.seenVersion) <= 0) return;

    this.seenVersion = newest.version;
    try {
      this.store.save({ version: newest.version });
    } catch (error) {
      Logger.error('the seen changelog version could not be saved', error);
    }
  }

  private findUnseen(hasRunBefore: boolean): ChangelogRelease[] {
    const { seenVersion } = this;
    if (seenVersion) {
      return this.releases.filter(({ version }) => compareVersions(version, seenVersion) > 0);
    }

    // Updated from before the changelog: what they had is unknown, so only the newest.
    return hasRunBefore ? this.releases.slice(0, 1) : [];
  }
}

function keepPlayerChanges(releases: ChangelogRelease[]): ChangelogRelease[] {
  return releases.flatMap(({ version, changes }) => {
    const shown = changes.filter(({ type }) => PLAYER_TYPES.includes(type));

    return shown.length ? [{ version, changes: shown }] : [];
  });
}
