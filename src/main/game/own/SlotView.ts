import { messageProblems } from '@core/messages/MessageProblems';
import type { SessionState } from '@core/session/SessionState';

/** One thing told of a connection: it looks at the state, and is ended with the connection. */
export interface ConnectionView {
  follow(state: SessionState): void;
  /** At once, for a view whose `follow` waits. */
  followNow?(state: SessionState): void;
  /** Drops what `follow` left waiting. */
  cancelPending?(): void;
  end(): void;
}

export interface SlotViewOptions {
  /** Kept when the connection ends, and the window isn't told. */
  isKept?: boolean;
  /**
   * Looks `intervalMs` after the first state not looked at yet, with everything heard until then.
   * A timer of its own has nothing above it: what it throws is logged under `problemName`.
   */
  throttle?: { intervalMs: number; problemName: string };
}

/** A view built from the state: what it last told the window, told again only once it differs. */
export class SlotView<View> implements ConnectionView {
  private current: View | null = null;
  private timer: NodeJS.Timeout | undefined;

  constructor(
    /** `previous` itself while nothing it shows changed. */
    private readonly build: (state: SessionState, previous: View | null) => View | null,
    private readonly tell: (view: View | null) => void,
    private readonly options: SlotViewOptions = {},
  ) {}

  get view(): View | null {
    return this.current;
  }

  follow(state: SessionState): void {
    const { throttle } = this.options;
    if (!throttle) {
      this.followNow(state);
      return;
    }

    this.timer ??= setTimeout(
      () => messageProblems.guard(throttle.problemName, () => this.followNow(state)),
      throttle.intervalMs,
    );
  }

  followNow(state: SessionState): void {
    this.cancelPending();
    // Built before it counts as told: one that throws is built again at the next message.
    const view = this.build(state, this.current);
    if (view === this.current) return;

    this.current = view;
    this.tell(view);
  }

  cancelPending(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  end(): void {
    this.cancelPending();
    if (this.options.isKept) return;

    this.current = null;
    this.tell(null);
  }
}
