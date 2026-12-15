import { Logger } from '@main/logging/Logger';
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

  /** What the window last asked for: shown again once "Close the app?" is answered. */
  private windowState: OverlayState = NONE;

  private isAskingToClose = false;

  constructor(
    private readonly page: OverlayPage,
    private readonly host: OverlayHost,
  ) {}

  get currentState(): OverlayState {
    return this.state;
  }

  /**
   * What the window asks for. While "Close the app?" is up it only waits behind it: a close
   * shortcut holding Alt (Alt+Shift+Q) would otherwise take the question away with Alt's key-up.
   */
  show(state: OverlayState): void {
    this.windowState = state;
    if (!this.isAskingToClose) this.apply(state);
  }

  /** "Close the app?" (or "Restart the app?") over everything, until `stopAskingToClose`. */
  askToClose(isRestart = false): void {
    this.isAskingToClose = true;
    this.apply({ kind: 'exit', isRestart });
  }

  /** Cancelled: back to what the window asks for. */
  stopAskingToClose(): void {
    this.isAskingToClose = false;
    this.apply(this.windowState);
  }

  private apply(state: OverlayState): void {
    if (state.kind !== this.state.kind) {
      // Arranging comes and goes with Alt: only worth reading while working on it.
      const isArranging = state.kind === 'arrange' || this.state.kind === 'arrange';
      (isArranging ? Logger.debug : Logger.info)(`overlay: ${this.state.kind} → ${state.kind}`);
    }
    this.state = state;
    this.page.showState(state);

    switch (state.kind) {
      case 'none':
        // Settings had the keyboard: Escape and × must not strand it in a hidden page.
        if (this.page.isFocused()) this.host.restoreKeyboard();
        this.page.setVisible(false);
        return;
      case 'settings':
      case 'exit':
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
    const isModal = this.state.kind === 'settings' || this.state.kind === 'exit';
    if (isModal) this.page.setBounds(this.host.getWindowBounds());
  }
}
