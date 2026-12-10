import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LogFile } from '@main/logging/LogFile';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLogsFolder } from './support';

let folder: string;

beforeEach(() => {
  folder = createLogsFolder();
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
  vi.restoreAllMocks();
});

describe('when the log cannot be written', () => {
  it('stops logging without breaking the app', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const blockedPath = join(folder, 'not-a-folder');
    writeFileSync(blockedPath, '');
    const logFile = new LogFile(blockedPath);

    expect(() => {
      logFile.open();
      logFile.write('error', 'app', 'something broke');
      logFile.close();
    }).not.toThrow();
    expect(console.error).toHaveBeenCalledWith('logging stopped', expect.any(Error));
  });
});
