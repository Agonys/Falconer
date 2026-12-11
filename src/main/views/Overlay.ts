import type { Logger } from '@main/logging/logger';
import type { OverlayState } from '@shared/overlay/OverlayState';
import type { ViewBounds } from '@shared/views/GameViewPlacement';

/** What `Overlay` needs from the overlay view. */
export interface OverlayPage {
  setBounds(bounds: ViewBounds): void;
  setVisible(isVisible: boolean): void;
  isFocused(): boolean;
  focus(): void;
  showState(state: OverlayState): void;
}

export interface OverlayHost {
  /** The window's whole content area. */
  getWindowBounds(): ViewBounds;
  /** Gives the keyboard back to the focused pane. */
  restoreKeyboard(): void;
}

const NONE: OverlayState = { kind: 'none' };

/**
 * The view above the game views, for what must be drawn over them: Settings over the whole
 * window, the Alt covers over the panes. It's hidden the rest of the time, so the game views
 * take the mouse.
 */
export class Overlay {
  private state: OverlayState = NONE;

  constructor(
    private readonly page: OverlayPage,
    private readonly host: OverlayHost,
    private readonly logger: Logger,
  ) {}

  get currentState(): OverlayState {
    return this.state;
  }

  show(state: OverlayState): void {
    if (state.kind !== this.state.kind)
      this.logger.info(`overlay: ${this.state.kind} → ${state.kind}`);
    this.state = state;
    this.page.showState(state);

    switch (state.kind) {
      case 'none':
        // Settings had the keyboard: Escape and × must not strand it in a hidden page.
        if (this.page.isFocused()) this.host.restoreKeyboard();
        this.page.setVisible(false);
        return;
      case 'settings':
        this.page.setBounds(this.host.getWindowBounds());
        this.page.setVisible(true);
        this.page.focus();
        return;
      case 'arrange':
        // The keyboard stays where it is: Alt's key-up comes from there.
        this.page.setBounds(state.area);
        this.page.setVisible(true);
        return;
    }
  }

  /** The window changed size: a modal keeps covering all of it. */
  fitWindow(): void {
    if (this.state.kind === 'settings') this.page.setBounds(this.host.getWindowBounds());
  }
}
