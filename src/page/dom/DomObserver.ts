import { log, type PageLog } from '@page/log';

type FrameListener = () => void;

const OBSERVED_CHANGES: MutationObserverInit = {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['hidden', 'class', 'style'],
};

/**
 * One MutationObserver for every tweak: a listener runs at most once per animation frame in which
 * the page changed, and one that throws doesn't stop the others.
 */
export class DomObserver {
  private readonly frameListeners = new Set<FrameListener>();
  private observer: MutationObserver | null = null;
  private isFrameQueued = false;

  constructor(private readonly log: PageLog) {}

  onChangedFrame(listener: FrameListener): void {
    this.frameListeners.add(listener);
    this.start();
  }

  private start(): void {
    if (this.observer) return;

    this.observer = new MutationObserver(() => this.queueFrame());
    this.observer.observe(document.body, OBSERVED_CHANGES);
  }

  private queueFrame(): void {
    if (this.isFrameQueued) return;

    this.isFrameQueued = true;
    requestAnimationFrame(() => this.runFrame());
  }

  private runFrame(): void {
    this.isFrameQueued = false;
    for (const listener of this.frameListeners) {
      try {
        listener();
      } catch (error) {
        this.log.warn('a page change listener failed', error);
      }
    }
  }
}

export const domObserver = new DomObserver(log);
