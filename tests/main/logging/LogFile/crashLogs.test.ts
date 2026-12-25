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

function logsNamed(prefix: string): string[] {
  return readdirSync(folder).filter((name) => name.startsWith(prefix));
}

const crashLogs = (): string[] => logsNamed('crash-');
const endedLogs = (): string[] => logsNamed('ended-');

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

  it('keeps a session that stopped without a crash as an ended log', () => {
    runSession((logFile) => logFile.write('info', 'app', 'last words'));

    runSession(() => {});

    const [endedLog] = endedLogs();
    expect(readFileSync(join(folder, endedLog), 'utf8')).toContain('last words');
    expect(crashLogs()).toEqual([]);
  });

  it('keeps a session that crashed and then stopped as a crash log', () => {
    runSession((logFile) => {
      logFile.write('error', 'app', 'a page died');
      logFile.markCrashed();
    });

    runSession(() => {});

    expect(crashLogs()).toHaveLength(1);
    expect(endedLogs()).toEqual([]);
  });

  it('does not carry a crash over to the session after', () => {
    runSession((logFile) => {
      logFile.markCrashed();
      logFile.close();
    });
    runSession((logFile) => {
      logFile.write('info', 'app', 'session started');
      logFile.close();
      logFile.markCrashed();
    });

    runSession(() => {});

    expect(crashLogs()).toHaveLength(1);
    expect(endedLogs()).toEqual([]);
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

    expect(endedLogs()).toHaveLength(1);
  });

  it('keeps only the ten newest crash logs', () => {
    for (let day = 10; day < 22; day++) {
      writeFileSync(join(folder, `crash-2026-12-${day}_10-00-00-000.log`), 'old');
    }

    runSession(() => {});

    expect(crashLogs()).toHaveLength(10);
    expect(existsSync(join(folder, 'crash-2026-12-10_10-00-00-000.log'))).toBe(false);
  });

  it('keeps only the five newest ended logs, and no crash log goes for them', () => {
    for (let day = 10; day < 20; day++) {
      writeFileSync(join(folder, `ended-2026-12-${day}_10-00-00-000.log`), 'old');
      writeFileSync(join(folder, `crash-2026-12-${day}_10-00-00-000.log`), 'old');
    }

    runSession(() => {});

    expect(endedLogs()).toHaveLength(5);
    expect(existsSync(join(folder, 'ended-2026-12-19_10-00-00-000.log'))).toBe(true);
    expect(crashLogs()).toHaveLength(10);
  });
});
