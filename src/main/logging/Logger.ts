import { formatLogDetails } from '@shared/logging/formatLogDetails';
import { canColor, colorLogLine } from './colorLogLine';
import { formatTimestamp } from './formatTimestamp';
import { LogFile, type LogLevel } from './LogFile';
import { removeUrlParameters } from './removeUrlParameters';

const APP_SOURCE = 'app';
/** Electron sets `defaultApp` when started as `electron .`; never in the packaged app. */
const isFromSource = Boolean(process.env.ELECTRON_RENDERER_URL || process.defaultApp);
const isColored = isFromSource && canColor();

/**
 * The session log, logs/recent.log. Nothing is written before `open`. From source
 * (`pnpm dev`, `pnpm start`: `electron .`) the terminal shows every line too, in colour when
 * it's a terminal (`NO_COLOR` turns that off); the file stays plain text.
 *
 * `debug` is for the details only worth reading while working on something: it's kept when run
 * from source, or with Settings → Dev mode → Debug log, so the packaged app's log stays short.
 */
export class Logger {
  private static logFile: LogFile | null = null;
  /** Settings → Dev mode → Debug log: `debug` lines in the packaged app too. */
  private static isDebugOn = false;
  /** The app was told from outside to end: its helper processes are told too. */
  private static hasBeenToldToEnd = false;

  static open(folder: string): void {
    Logger.logFile = new LogFile(folder);
    Logger.logFile.open();
  }

  static keepDebugLines(isOn: boolean): void {
    if (isOn === Logger.isDebugOn) return;

    Logger.isDebugOn = isOn;
    Logger.info(isOn ? 'debug lines kept (Dev mode)' : 'debug lines left out');
  }

  static close(): void {
    Logger.logFile?.close();
  }

  static debug(...details: unknown[]): void {
    Logger.write('debug', APP_SOURCE, details);
  }

  static info(...details: unknown[]): void {
    Logger.write('info', APP_SOURCE, details);
  }

  static warn(...details: unknown[]): void {
    Logger.write('warning', APP_SOURCE, details);
  }

  static error(...details: unknown[]): void {
    Logger.write('error', APP_SOURCE, details);
  }

  /** An error that leaves the app in an unknown state: the log is kept as a crash log. */
  static crash(...details: unknown[]): void {
    Logger.logFile?.markCrashed();
    Logger.write('error', APP_SOURCE, details);
  }

  static expectProcessesToDie(): void {
    Logger.hasBeenToldToEnd = true;
  }

  /** Whether the app is being ended from outside: nothing that died is to be brought back. */
  static get isEndingFromOutside(): boolean {
    return Logger.hasBeenToldToEnd;
  }

  /**
   * A page's or helper's process is gone: a crash, unless it was killed (or couldn't start
   * again) while the app was being ended from outside.
   */
  static processGone(message: string, details: { reason: string; exitCode: number }): void {
    const isExpected =
      Logger.isEndingFromOutside && ['killed', 'launch-failed'].includes(details.reason);

    if (isExpected) Logger.info(message, details);
    else Logger.crash(message, details);
  }

  /** A message from a page (the window, the overlay, a game view), under the page's name. */
  static page(level: LogLevel, source: string, message: string): void {
    Logger.write(level, source, [message]);
  }

  private static write(level: LogLevel, source: string, details: unknown[]): void {
    if (level === 'debug' && !isFromSource && !Logger.isDebugOn) return;

    const message = removeUrlParameters(formatLogDetails(details));
    Logger.logFile?.write(level, source, message);

    if (!isFromSource) return;
    const timestamp = formatTimestamp(new Date());
    console.log(
      isColored
        ? colorLogLine(timestamp, level, source, message)
        : `${timestamp} [${level}] [${source}] ${message}`,
    );
  }
}
