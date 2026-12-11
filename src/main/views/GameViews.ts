import type { Logger } from '@main/logging/logger';
import type { GameViewSettings } from '@shared/settings/AppSettings';
import type { GameViewPlacement, ViewBounds } from '@shared/views/GameViewPlacement';
import type { WindowSpots } from '@shared/windowSpots/WindowSpot';

/** What `GameViews` needs from one native view. */
export interface GameView {
  /** Its page's `webContents.id`, to know a message comes from a game page. */
  pageId: number;
  setBounds(bounds: ViewBounds): void;
  setVisible(isVisible: boolean): void;
  setZoom(zoom: number): void;
  /** Passes changed settings to the page's tweaks. */
  applySettings(settings: GameViewSettings): void;
  /** Passes the window spots to the page's tweaks. */
  applyWindowSpots(spots: WindowSpots): void;
  /** Whether the page has the keyboard. */
  isFocused(): boolean;
  /** Gives the page the keyboard. */
  focus(): void;
  /** Closes the page and takes the view off the window. */
  destroy(): void;
}

export interface GameViewsWindow {
  createView(slotId: string): GameView;
  /** Gives the keyboard back to the window's own page. */
  focusShell(): void;
}

/** The view keeps the page's size, in whole pixels: fractions blur it. */
function roundBounds({ x, y, width, height }: ViewBounds): ViewBounds {
  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.max(0, Math.round(width)),
    height: Math.max(0, Math.round(height)),
  };
}

/**
 * One native view per slot that the window wants loaded, placed where the window measured its
 * pane. A view the window no longer lists is closed; one placed nowhere stays loaded, hidden.
 */
export class GameViews {
  private readonly views = new Map<string, GameView>();

  /** The slots whose view is on screen now. */
  private readonly shown = new Set<string>();

  /** The focused pane's slot, as the window last said. */
  private focusedSlotId: string | null = null;

  constructor(
    private readonly window: GameViewsWindow,
    private readonly logger: Logger,
  ) {}

  place(placements: GameViewPlacement[]): void {
    const listed = new Set(placements.map(({ slotId }) => slotId));
    for (const slotId of [...this.views.keys()]) {
      if (!listed.has(slotId)) this.close(slotId);
    }

    for (const placement of placements) this.placeOne(placement);
  }

  /**
   * The focused pane takes the keyboard: its game page if it shows one, the window otherwise
   * (our own screens are in the window's page).
   */
  focus(slotId: string): void {
    this.focusedSlotId = slotId;
    const view = this.views.get(slotId);
    if (view && this.shown.has(slotId)) {
      if (!view.isFocused()) view.focus();
      return;
    }

    this.window.focusShell();
  }

  /** After something above the panes had the keyboard (Settings): back to the focused pane. */
  refocus(): void {
    if (this.focusedSlotId) this.focus(this.focusedSlotId);
    else this.window.focusShell();
  }

  applySettings(settings: GameViewSettings): void {
    for (const view of this.views.values()) view.applySettings(settings);
  }

  applyWindowSpots(spots: WindowSpots): void {
    for (const view of this.views.values()) view.applyWindowSpots(spots);
  }

  /** Whether this page is one of the game views'. */
  ownsPage(pageId: number): boolean {
    return [...this.views.values()].some((view) => view.pageId === pageId);
  }

  closeAll(): void {
    for (const slotId of [...this.views.keys()]) this.close(slotId);
  }

  private placeOne({ slotId, bounds, zoom }: GameViewPlacement): void {
    const view = this.views.get(slotId) ?? this.open(slotId);
    view.setZoom(zoom);
    if (bounds) {
      view.setBounds(roundBounds(bounds));
      view.setVisible(true);
      this.shown.add(slotId);
      return;
    }

    this.shown.delete(slotId);

    // A hidden page would keep the keys, and Alt's key-up with them.
    if (view.isFocused()) this.window.focusShell();
    view.setVisible(false);
  }

  private open(slotId: string): GameView {
    const view = this.window.createView(slotId);
    this.views.set(slotId, view);
    this.logger.info('game view opened for', slotId);

    return view;
  }

  private close(slotId: string): void {
    const view = this.views.get(slotId);
    if (!view) return;

    if (view.isFocused()) this.window.focusShell();
    view.destroy();
    this.views.delete(slotId);
    this.shown.delete(slotId);
    this.logger.info('game view closed for', slotId);
  }
}
