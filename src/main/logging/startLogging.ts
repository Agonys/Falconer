import fs from 'node:fs';
import { MessageRecorder } from '@main/game/MessageRecorder';
import { app } from 'electron';
import { getLogsFolder } from './getLogsFolder';
import { Logger } from './Logger';
import { logAppFailures } from './logAppFailures';
import { logMessageProblems } from './logMessageProblems';
import { logPageFailures } from './logPageFailures';
import { logPageMessages } from './logPageMessages';

interface ProcessMemory {
  rss: number;
  pss: number;
  uss: number;
  shared: number;
}

interface ProcessMetrics extends ProcessMemory {
  pid: number;
  type: string;
  workingSetMB: number;
  peakWorkingSetMB: number;
}

function getProcessMemory(pid: number): ProcessMemory | null {
  try {
    const content = fs.readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8');

    const getKB = (key: string): number => {
      const match = content.match(new RegExp(`^${key}:\\s+(\\d+)`, 'm'));

      return match ? Number(match[1]) : 0;
    };

    const privateKB = getKB('Private_Clean') + getKB('Private_Dirty');

    const sharedKB = getKB('Shared_Clean') + getKB('Shared_Dirty');

    return {
      rss: getKB('Rss') / 1024,
      pss: getKB('Pss') / 1024,
      uss: privateKB / 1024,
      shared: sharedKB / 1024,
    };
  } catch {
    // Process may have exited or /proc access may be restricted.
    return null;
  }
}

export function getAllProcessMetrics(): {
  processes: ProcessMetrics[];
  total: ProcessMemory;
} {
  const processes: ProcessMetrics[] = [];

  for (const process of app.getAppMetrics()) {
    const memory = getProcessMemory(process.pid);

    if (!memory) continue;

    processes.push({
      pid: process.pid,
      type: process.type,
      ...memory,
      workingSetMB: process.memory.workingSetSize / 1024,
      peakWorkingSetMB: process.memory.peakWorkingSetSize / 1024,
    });
  }

  const total: ProcessMemory = processes.reduce(
    (sum, process) => ({
      rss: sum.rss + process.rss,
      pss: sum.pss + process.pss,
      uss: sum.uss + process.uss,
      shared: sum.shared + process.shared,
    }),
    { rss: 0, pss: 0, uss: 0, shared: 0 },
  );

  return { processes, total };
}

/** Call it after the single-instance check: opening clears the previous session's log. */
export function startLogging(): void {
  const logsFolder = getLogsFolder();
  Logger.open(logsFolder);
  MessageRecorder.setFolder(logsFolder);

  Logger.info('session started', {
    app: app.getVersion(),
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    platform: `${process.platform} ${process.arch}`,
    isPackaged: app.isPackaged,
    dataFolder: app.getPath('userData'),
    logsFolder,
  });

  // setInterval(() => {
  //   const { processes, total } = getAllProcessMetrics();
  //   Logger.debug('memory interval: ', {
  //     processes,
  //     RSS: `${total.rss.toFixed(1)} MB`,
  //     PSS: `${total.pss.toFixed(1)} MB`,
  //     USS: `${total.uss.toFixed(1)} MB`,
  //     Shared: `${total.shared.toFixed(1)} MB`,
  //   });
  // }, 30000);

  logAppFailures();
  logMessageProblems();

  app.on('web-contents-created', (_event, contents) => {
    logPageMessages(contents);
    logPageFailures(contents);
  });

  app.on('will-quit', () => Logger.close());
}
