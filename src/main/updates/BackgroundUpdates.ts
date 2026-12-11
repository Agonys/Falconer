import type { Logger } from '@main/logging/logger';
import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';
import type { UpdateCheckOutcome } from './checkForUpdate';

/** What the background checks need from electron-updater. */
export interface BackgroundUpdater {
  /** Never rejects: a failure is an outcome. */
  check(): Promise<UpdateCheckOutcome>;
  /** Resolves once the found version is on disk. */
  download(): Promise<unknown>;
  /** Quits, installs the downloaded version and starts it. */
  install(): void;
}

const NONE: AppUpdateStatus = { kind: 'none' };

function describeError(error: unknown): unknown {
  return error instanceof Error ? error.message.split('\n')[0] : error;
}

/**
 * Owns the download of a newer version, from the start's update window ("Later" leaves it going)
 * or from a check while the app runs. A found version downloads by itself; only the player
 * restarts into it.
 */
export class BackgroundUpdates {
  private status: AppUpdateStatus = NONE;
  private isChecking = false;

  constructor(
    private readonly updater: BackgroundUpdater,
    private readonly showStatus: (status: AppUpdateStatus) => void,
    private readonly logger: Logger,
  ) {}

  get currentStatus(): AppUpdateStatus {
    return this.status;
  }

  /** Rejects when the download fails, after going back to no update, so a later check retries. */
  download(version: string): Promise<void> {
    this.setStatus({ kind: 'downloading', version, percent: 0 });

    return this.updater.download().then(
      () => this.setStatus({ kind: 'ready', version }),
      (error: unknown) => {
        this.setStatus(NONE);
        throw error;
      },
    );
  }

  /** Whole percents only, so the badge isn't redrawn on every chunk. */
  showProgress(percent: number): void {
    const wholePercent = Math.floor(percent);
    if (this.status.kind !== 'downloading' || this.status.percent === wholePercent) return;

    this.setStatus({ ...this.status, percent: wholePercent });
  }

  /** The start just checked, so the first check waits a whole interval. */
  checkEvery(intervalMs: number): void {
    setInterval(() => void this.check(), intervalMs);
    this.logger.info('update checks while running: every', `${intervalMs / 60_000} min`);
  }

  async check(): Promise<void> {
    if (this.isChecking) {
      this.logger.warn('update check skipped: the last one is still running');
      return;
    }

    if (this.status.kind !== 'none') {
      this.logger.info(`update check skipped: ${this.status.version} is ${this.status.kind}`);
      return;
    }

    this.isChecking = true;
    const outcome = await this.updater.check();
    this.isChecking = false;
    this.logOutcome(outcome);
    if (outcome.kind !== 'available') return;

    try {
      await this.download(outcome.version);
      this.logger.info(
        'update downloaded while running: the badge offers a restart',
        outcome.version,
      );
    } catch (error) {
      this.logger.warn('update download failed: the next check tries again:', describeError(error));
    }
  }

  install(): void {
    if (this.status.kind !== 'ready') {
      this.logger.warn('restart to update asked with nothing downloaded: ignored');
      return;
    }

    this.logger.info('restart to update: installing', this.status.version);
    this.updater.install();
  }

  private logOutcome(outcome: UpdateCheckOutcome): void {
    if (outcome.kind === 'available') {
      this.logger.info('update check while running: found', outcome.version);
      return;
    }

    if (outcome.kind === 'failed') {
      const reason = describeError(outcome.error);
      this.logger.warn('update check while running failed: trying again later:', reason);
      return;
    }

    this.logger.info('update check while running:', outcome.kind);
  }

  private setStatus(status: AppUpdateStatus): void {
    this.status = status;
    this.showStatus(status);
  }
}
