import { join } from 'node:path';
import { sanitizeAppSettings } from '@main/settings/sanitizeAppSettings';
import { sanitizeWindowSpots } from '@main/windowSpots/sanitizeWindowSpots';
import type { AppSettings } from '@shared/settings/AppSettings';
import type { WindowSpots } from '@shared/windowSpots/WindowSpot';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';
import { JsonFileStore } from './JsonFileStore';
import { sanitizeWorkspacePreferences } from './sanitizeWorkspacePreferences';

export interface Stores {
  workspace: JsonFileStore<WorkspacePreferences>;
  settings: JsonFileStore<AppSettings>;
  windowSpots: JsonFileStore<WindowSpots>;
}

/** Every file the app keeps in its data folder. */
export function createStores(dataFolder: string): Stores {
  return {
    workspace: new JsonFileStore(join(dataFolder, 'workspace.json'), sanitizeWorkspacePreferences),
    settings: new JsonFileStore(join(dataFolder, 'settings.json'), sanitizeAppSettings),
    windowSpots: new JsonFileStore(join(dataFolder, 'window-spots.json'), sanitizeWindowSpots),
  };
}
