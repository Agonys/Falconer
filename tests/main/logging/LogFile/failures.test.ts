import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LogFile } from '@main/logging/LogFile';
import { createTemporaryFolder } from '@tests/support/createTemporaryFolder';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let folder: string;

beforeEach(() => {
  folder = createTemporaryFolder();
});

afterEach(() => {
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
