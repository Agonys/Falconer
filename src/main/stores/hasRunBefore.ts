import { readdirSync } from 'node:fs';

export function listFiles(folder: string): string[] {
  try {
    return readdirSync(folder);
  } catch {
    return [];
  }
}

/** Every start of the app has written workspace.json, so a data folder without one is new. */
export function hasRunBefore(dataFolder: string): boolean {
  return listFiles(dataFolder).some((name) => name.startsWith('workspace.json'));
}
