import { join } from 'node:path';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';
import { JsonFileStore } from './JsonFileStore';
import { sanitizeWorkspacePreferences } from './sanitizeWorkspacePreferences';

export interface Stores {
  workspace: JsonFileStore<WorkspacePreferences>;
}

/** Every file the app keeps in its data folder. */
export function createStores(dataFolder: string): Stores {
  return {
    workspace: new JsonFileStore(join(dataFolder, 'workspace.json'), sanitizeWorkspacePreferences),
  };
}
