import { closeSync, fsyncSync, openSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/** Windows can't open a folder to sync it: the rename is then left to the system. */
function syncFolder(folder: string): void {
  try {
    const handle = openSync(folder, 'r');
    try {
      fsyncSync(handle);
    } finally {
      closeSync(handle);
    }
  } catch {
    // The file itself is on disk already.
  }
}

/**
 * Writes a temporary file, has it on disk, then renames it over `file`: a crash or a power cut
 * leaves the old text or the new one, never half a file or an empty one.
 */
export function writeDurably(file: string, text: string): void {
  const temporaryFile = `${file}.tmp`;
  const handle = openSync(temporaryFile, 'w');
  try {
    writeFileSync(handle, text);
    fsyncSync(handle);
  } finally {
    closeSync(handle);
  }
  renameSync(temporaryFile, file);
  syncFolder(dirname(file));
}
