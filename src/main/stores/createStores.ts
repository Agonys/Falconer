import { join } from 'node:path';
import { sanitizeWindowSpots } from '@features/windowPositions/main';
import type { WindowSpots } from '@features/windowPositions/shared';
import { sanitizeDropHistory } from '@main/drops/sanitizeDropHistory';
import { sanitizeAppSettings } from '@main/settings/sanitizeAppSettings';
import type { AppSettings } from '@shared/settings/AppSettings';
import type { DropHistory } from '@shared/views/DropHistory';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';
import { JsonFileStore } from './JsonFileStore';
import { sanitizeWorkspacePreferences } from './sanitizeWorkspacePreferences';

export interface Stores {
  workspace: JsonFileStore<WorkspacePreferences>;
  settings: JsonFileStore<AppSettings>;
  windowSpots: JsonFileStore<WindowSpots>;
  drops: JsonFileStore<DropHistory>;
}

/** Every file the app keeps in its data folder. */
export function createStores(dataFolder: string): Stores {
  return {
    workspace: new JsonFileStore(join(dataFolder, 'workspace.json'), sanitizeWorkspacePreferences),
    settings: new JsonFileStore(join(dataFolder, 'settings.json'), sanitizeAppSettings),
    windowSpots: new JsonFileStore(join(dataFolder, 'window-spots.json'), sanitizeWindowSpots),
    drops: new JsonFileStore(
      join(dataFolder, 'drop-history.json'),
      sanitizeDropHistory,
      ({ characters, recent }) => ({ characters: characters.length, recent: recent.length }),
    ),
  };
}
