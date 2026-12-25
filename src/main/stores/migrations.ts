import type { Migration } from './Migration';

/**
 * A renamed or moved key goes here, as one more entry at the end of its file's list: the entry's
 * index is the version it reads. Never change or remove an entry that has been released.
 */
export const SETTINGS_MIGRATIONS: readonly Migration[] = [
  // 0 → 1: files from before the version, same fields.
  (stored) => stored,
];

export const WORKSPACE_MIGRATIONS: readonly Migration[] = [
  // 0 → 1: files from before the version, same fields.
  (stored) => stored,
];
