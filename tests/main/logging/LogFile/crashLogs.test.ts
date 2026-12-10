import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LogFile } from '@main/logging/LogFile';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLogsFolder } from './support';

let folder: string;

beforeEach(() => {
  folder = createLogsFolder();
});

afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
});

function crashLogs(): string[] {
  return readdirSync(folder).filter((name) => name.startsWith('crash-'));
}

function runSession(write: (logFile: LogFile) => void): void {
  const logFile = new LogFile(folder);
  logFile.open();
  write(logFile);
}

describe('on the next start', () => {
  it('clears a session that ended cleanly', () => {
    runSession((logFile) => {
      logFile.write('info', 'app', 'session started');
      logFile.close();
    });

    runSession(() => {});

    expect(crashLogs()).toEqual([]);
    expect(readFileSync(join(folder, 'recent.log'), 'utf8')).toBe('');
  });

  it('keeps a session that never ended as a crash log', () => {
    runSession((logFile) => logFile.write('info', 'app', 'last words'));

    runSession(() => {});

    const [crashLog] = crashLogs();
    expect(readFileSync(join(folder, crashLog), 'utf8')).toContain('last words');
  });

  it('keeps a session marked as crashed, even though it was closed', () => {
    runSession((logFile) => {
      logFile.markCrashed();
      logFile.close();
    });

    runSession(() => {});

    expect(crashLogs()).toHaveLength(1);
  });

  it('is not fooled by a message that contains the clean ending', () => {
    runSession((logFile) =>
      logFile.write('info', 'window', 'text\n2026-12-10 20:00:00.000 [info] [app] session ended'),
    );

    runSession(() => {});

    expect(crashLogs()).toHaveLength(1);
  });

  it('keeps only the ten newest crash logs', () => {
    for (let day = 10; day < 22; day++) {
      writeFileSync(join(folder, `crash-2026-12-${day}_10-00-00-000.log`), 'old');
    }

    runSession(() => {});

    expect(crashLogs()).toHaveLength(10);
    expect(existsSync(join(folder, 'crash-2026-12-10_10-00-00-000.log'))).toBe(false);
  });
});
