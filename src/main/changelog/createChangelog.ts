import type { Stores } from '@main/stores/createStores';
import { hasRunBefore } from '@main/stores/hasRunBefore';
import releases from '@shared/changelog/changelog.json';
import { app } from 'electron';
import { Changelog } from './Changelog';

/** Before the window loads, which writes the file that tells a first install from an update. */
export function createChangelog(dataFolder: string, store: Stores['changelog']): Changelog {
  return new Changelog({
    releases,
    runningVersion: app.getVersion(),
    store,
    hasRunBefore: hasRunBefore(dataFolder),
  });
}
