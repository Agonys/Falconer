import { join } from 'node:path';
import { sanitizeWindowSpots } from '@features/windowPositions/main';
import type { WindowSpots } from '@features/windowPositions/shared';
import { type SeenChangelog, sanitizeSeenChangelog } from '@main/changelog/SeenChangelog';
import { DropFiles } from '@main/drops/DropFiles';
import { parseKillRates, type StoredKillRates } from '@main/killRates/parseKillRates';
import { parseSavedActions } from '@main/savedActions/parseSavedActions';
import { sanitizeAppSettings } from '@main/settings/sanitizeAppSettings';
import type { AppSettings } from '@shared/settings/AppSettings';
import type { SavedAction } from '@shared/views/ActionBar';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';
import { BackedUpJsonFile } from './BackedUpJsonFile';
import { JsonFileStore } from './JsonFileStore';
import { SETTINGS_MIGRATIONS, WORKSPACE_MIGRATIONS } from './migrations';
import { sanitizeWorkspacePreferences } from './sanitizeWorkspacePreferences';

export interface Stores {
  workspace: JsonFileStore<WorkspacePreferences>;
  settings: JsonFileStore<AppSettings>;
  windowSpots: JsonFileStore<WindowSpots>;
  savedActions: BackedUpJsonFile<SavedAction[]>;
  drops: DropFiles;
  changelog: JsonFileStore<SeenChangelog>;
  killRates: BackedUpJsonFile<StoredKillRates>;
}

/** Every file the app keeps in its data folder. */
export function createStores(dataFolder: string): Stores {
  return {
    workspace: new JsonFileStore(
      join(dataFolder, 'workspace.json'),
      sanitizeWorkspacePreferences,
      WORKSPACE_MIGRATIONS,
    ),
    settings: new JsonFileStore(
      join(dataFolder, 'settings.json'),
      sanitizeAppSettings,
      SETTINGS_MIGRATIONS,
    ),
    windowSpots: new JsonFileStore(join(dataFolder, 'window-spots.json'), sanitizeWindowSpots),
    savedActions: new BackedUpJsonFile(
      join(dataFolder, 'saved-actions.json'),
      parseSavedActions,
      () => [],
    ),
    drops: new DropFiles(dataFolder),
    changelog: new JsonFileStore(join(dataFolder, 'changelog-seen.json'), sanitizeSeenChangelog),
    killRates: new BackedUpJsonFile(
      join(dataFolder, 'kill-rates.json'),
      parseKillRates,
      () => ({}),
    ),
  };
}
