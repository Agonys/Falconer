import { readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LogFile } from '@main/logging/LogFile';
import { MAX_LOG_FILE_BYTES, MAX_LOG_MESSAGE_LENGTH } from '@main/logging/logLimits';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLogsFolder } from './support';

let folder: string;

beforeEach(() => {
  folder = createLogsFolder();
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

describe('size', () => {
  it('drops the oldest half once the log is too big, cutting at a whole line', () => {
    const logFile = new LogFile(folder);
    logFile.open();
    const lineCount = Math.ceil(MAX_LOG_FILE_BYTES / MAX_LOG_MESSAGE_LENGTH) + 1;
    for (let line = 0; line < lineCount; line++) {
      logFile.write('info', 'app', `line ${line} `.padEnd(MAX_LOG_MESSAGE_LENGTH, '.'));
    }

    const file = join(folder, 'recent.log');
    const log = readFileSync(file, 'utf8');

    expect(statSync(file).size).toBeLessThan(MAX_LOG_FILE_BYTES);
    expect(log.split('\n')[1]).toMatch(/^\d{4}-\d{2}-\d{2} .* \[info\] \[app\] line \d+ /);
    expect(log).not.toContain('line 0 ');
  });

  it('cuts a message that is too long', () => {
    const logFile = new LogFile(folder);
    logFile.open();
    logFile.write('info', 'app', 'x'.repeat(MAX_LOG_MESSAGE_LENGTH * 2));

    const log = readFileSync(join(folder, 'recent.log'), 'utf8');
    expect(log.length).toBeLessThan(MAX_LOG_MESSAGE_LENGTH + 100);
  });
});
