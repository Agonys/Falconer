import type { Logger } from '@main/logging/logger';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';

/** What the offer needs from electron-updater. */
export interface UpdateDownloader {
  /** Resolves once the new version is on disk. */
  download(): Promise<unknown>;
  /** Quits, installs the downloaded version and starts it. */
  install(): void;
}

export interface UpdateOfferActions {
  /** Every state change, for the update window. */
  showState(state: UpdateWindowState): void;
  /** Opens the main window in place of the update window. */
  openApp(): void;
}

function describeError(error: unknown): unknown {
  return error instanceof Error ? error.message.split('\n')[0] : error;
}

/**
 * A newer version was found on start: downloads it, then offers to restart into it. "Later"
 * opens the app at any time; the download goes on and installs when the app quits.
 */
export class UpdateOffer {
  private state: UpdateWindowState;
  private isAppOpen = false;

  constructor(
    private readonly version: string,
    private readonly downloader: UpdateDownloader,
    private readonly actions: UpdateOfferActions,
    private readonly logger: Logger,
  ) {
    this.state = { kind: 'downloading', version, percent: 0 };
  }

  get currentState(): UpdateWindowState {
    return this.state;
  }

  start(): void {
    this.logger.info('update download started', this.version);
    this.actions.showState(this.state);
    this.downloader.download().then(
      () => this.finishDownload(),
      (error: unknown) => this.failDownload(error),
    );
  }

  /** Whole percents only, so the window isn't redrawn on every chunk. */
  showProgress(percent: number): void {
    const wholePercent = Math.floor(percent);
    if (this.state.kind !== 'downloading' || this.state.percent === wholePercent) return;

    this.setState({ kind: 'downloading', version: this.version, percent: wholePercent });
  }

  later(): void {
    const whatHappens = this.state.kind === 'ready' ? 'installs' : 'keeps downloading, installs';
    this.logger.info(`update later: opening the app; ${this.version} ${whatHappens} on quit`);
    this.openApp();
  }

  install(): void {
    if (this.state.kind !== 'ready') {
      this.logger.warn('update install asked before the download finished: ignored');
      return;
    }

    this.logger.info('update install: restarting into', this.version);
    this.downloader.install();
  }

  private finishDownload(): void {
    this.logger.info('update downloaded', this.version);
    this.setState({ kind: 'ready', version: this.version });
  }

  private failDownload(error: unknown): void {
    this.logger.warn('update download failed: opening the app anyway:', describeError(error));
    this.openApp();
  }

  private setState(state: UpdateWindowState): void {
    this.state = state;
    this.actions.showState(state);
  }

  /** Once: "Later" and a failed download can both ask for it. */
  private openApp(): void {
    if (this.isAppOpen) return;

    this.isAppOpen = true;
    this.actions.openApp();
  }
}
