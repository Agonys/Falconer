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
  /** Above the other game views (still under the covers and the overlay). */
  bringToFront(): void;
  /**
   * Resolves once the page has the view's size at its zoom and has drawn `frameCount` frames at
   * it, or after `timeoutMs`; at once if the page is gone.
   */
  waitForSize(frameCount: number, timeoutMs: number): Promise<void>;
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
  /** Solid covers over these areas, above the game views, resolved once drawn; none hides them. */
  cover(areas: ViewBounds[]): Promise<void>;
  /** Puts the covers and the overlay back above a game view brought to the front. */
  keepOnTop(): void;
}

/** Frames a page draws at its new size before its cover goes (as in Multiview). */
const READY_FRAMES = 3;
/** The cover goes after this long anyway. */
const READY_TIMEOUT_MS = 1000;
/**
 * A size change bigger than this, in either direction, is a layout change and is covered; a
 * smaller one (dragging the window's edge) is shown as it happens.
 */
const SIZE_JUMP_RATIO = 0.25;

/** The view keeps the page's size, in whole pixels: fractions blur it. */
function roundBounds({ x, y, width, height }: ViewBounds): ViewBounds {
  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.max(0, Math.round(width)),
    height: Math.max(0, Math.round(height)),
  };
}

function isSameBounds(first: ViewBounds, second: ViewBounds | null): boolean {
  return (
    second !== null &&
    first.x === second.x &&
    first.y === second.y &&
    first.width === second.width &&
    first.height === second.height
  );
}

function isSizeJump(from: ViewBounds, to: ViewBounds): boolean {
  const changed = (before: number, after: number): boolean =>
    Math.abs(after - before) > before * SIZE_JUMP_RATIO;

  return changed(from.width, to.width) || changed(from.height, to.height);
}

/**
 * - shown: in its pane.
 * - standby: behind the shown one, at its size, so showing it is only bringing it to the front.
 * - hidden: not drawn; Chromium gives a hidden page its new size only once it's shown again.
 */
type Role = 'shown' | 'standby' | 'hidden';

interface Move {
  slotId: string;
  placed: PlacedView;
  role: Role;
  /** null: hidden. */
  target: ViewBounds | null;
  zoom: number;
}

interface PlacedView {
  view: GameView;
  role: Role;
  /** What it was last given; null before its first placement. */
  bounds: ViewBounds | null;
  zoom: number;
}

/**
 * One native view per slot that the window wants loaded, placed where the window measured its
 * pane. A view the window no longer lists is closed; one placed nowhere stays loaded.
 *
 * A view never shows while it changes size: its page lays itself out again and the map is black
 * until it has drawn. So a view that appears, changes zoom or jumps in size gets a cover over its
 * new pane first, and the cover goes once the page has drawn at the new size. In one pane, the
 * other views wait behind the shown one at its size, as in Multiview: switching between them
 * only brings one to the front (docs/layout.md, "Switching without flicker").
 */
export class GameViews {
  private readonly views = new Map<string, PlacedView>();

  /** The slots whose view is still getting its new size under a cover, with its bounds. */
  private readonly settling = new Map<string, ViewBounds>();

  /** Bumped on every placement: only the latest one takes the covers away. */
  private placementCount = 0;

  /** The focused pane's slot, as the window last said. */
  private focusedSlotId: string | null = null;

  constructor(
    private readonly window: GameViewsWindow,
    private readonly logger: Logger,
  ) {}

  /**
   * Resolves once the covers this placement needed are gone. A newer placement that comes while
   * this one waits for its covers to be drawn replaces it.
   */
  async place(placements: GameViewPlacement[]): Promise<void> {
    const placement = ++this.placementCount;
    const listed = new Set(placements.map(({ slotId }) => slotId));
    for (const slotId of [...this.views.keys()]) {
      if (!listed.has(slotId)) this.close(slotId);
    }

    const shown = placements.filter(({ bounds }) => bounds !== null);
    // One game page on screen at full zoom: the others wait behind it, at its size.
    const standby =
      shown.length === 1 && shown[0].zoom === 1 && shown[0].bounds
        ? roundBounds(shown[0].bounds)
        : null;
    const moves = placements.map((placement) => this.planMove(placement, standby));

    // Nothing moves until its new place is covered on screen, and its old one too: a view
    // leaving a bigger pane would show in the gaps between the new ones.
    if (this.settling.size > 0) {
      const leaving = moves.flatMap(({ placed, target }) =>
        placed.role === 'shown' && placed.bounds && !isSameBounds(placed.bounds, target)
          ? [placed.bounds]
          : [],
      );
      await this.window.cover([...this.settling.values(), ...leaving]);
      if (placement !== this.placementCount) return;
    }

    for (const move of moves) this.applyMove(move);
    // Moved: only the new places stay covered.
    if (this.settling.size > 0) void this.window.cover([...this.settling.values()]);

    const front = moves.find(({ role }) => role === 'shown');
    const hasRoleChange = moves.some(({ placed, role }) => placed.role !== role);
    if (standby && front && hasRoleChange) {
      front.placed.view.bringToFront();
      this.window.keepOnTop();
    }
    for (const move of moves) move.placed.role = move.role;

    await this.uncoverWhenReady(placement);
  }

  /**
   * The focused pane takes the keyboard: its game page if it shows one, the window otherwise
   * (our own screens are in the window's page).
   */
  focus(slotId: string): void {
    this.focusedSlotId = slotId;
    const placed = this.views.get(slotId);
    const view = placed?.view;
    if (view && placed.role === 'shown') {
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
    for (const { view } of this.views.values()) view.applySettings(settings);
  }

  applyWindowSpots(spots: WindowSpots): void {
    for (const { view } of this.views.values()) view.applyWindowSpots(spots);
  }

  /** Whether this page is one of the game views'. */
  ownsPage(pageId: number): boolean {
    return [...this.views.values()].some(({ view }) => view.pageId === pageId);
  }

  closeAll(): void {
    for (const slotId of [...this.views.keys()]) this.close(slotId);
  }

  /** Where a view goes, and whether it needs a cover while it gets there. */
  private planMove({ slotId, bounds, zoom }: GameViewPlacement, standby: ViewBounds | null): Move {
    const placed = this.views.get(slotId) ?? this.open(slotId);
    const target = bounds ? roundBounds(bounds) : standby;
    if (!target) {
      this.settling.delete(slotId);
      return { slotId, placed, role: 'hidden', target: null, zoom: placed.zoom };
    }

    const role: Role = bounds ? 'shown' : 'standby';
    const targetZoom = bounds ? zoom : 1;
    // A new page is still loading: it has nothing to show at any size yet.
    const isNew = placed.bounds === null;
    const needsCover =
      role === 'shown' &&
      !isNew &&
      (placed.role === 'hidden' ||
        placed.zoom !== targetZoom ||
        isSizeJump(placed.bounds ?? target, target));
    if (role !== 'shown') this.settling.delete(slotId);
    else if (needsCover || this.settling.has(slotId)) this.settling.set(slotId, target);

    return { slotId, placed, role, target, zoom: targetZoom };
  }

  private applyMove({ placed, role, target, zoom }: Move): void {
    // A page that isn't shown would keep the keys, and Alt's key-up with them.
    if (role !== 'shown' && placed.view.isFocused()) this.window.focusShell();
    if (!target) {
      placed.view.setVisible(false);
      return;
    }

    placed.view.setZoom(zoom);
    placed.view.setBounds(target);
    placed.view.setVisible(true);
    placed.bounds = target;
    placed.zoom = zoom;
  }

  private async uncoverWhenReady(placement: number): Promise<void> {
    if (this.settling.size === 0) {
      void this.window.cover([]);
      return;
    }

    const started = Date.now();
    const slotIds = [...this.settling.keys()];
    await Promise.all(
      slotIds.map((slotId) =>
        this.views.get(slotId)?.view.waitForSize(READY_FRAMES, READY_TIMEOUT_MS),
      ),
    );
    // A newer placement waits for its own, and takes the covers away then.
    if (placement !== this.placementCount) return;

    this.settling.clear();
    void this.window.cover([]);
    this.logger.info(`game views ready under covers in ${Date.now() - started} ms`, slotIds);
  }

  private open(slotId: string): PlacedView {
    const placed: PlacedView = {
      view: this.window.createView(slotId),
      role: 'hidden',
      bounds: null,
      zoom: 1,
    };
    this.views.set(slotId, placed);
    this.logger.info('game view opened for', slotId);

    return placed;
  }

  private close(slotId: string): void {
    const view = this.views.get(slotId)?.view;
    if (!view) return;

    if (view.isFocused()) this.window.focusShell();
    view.destroy();
    this.views.delete(slotId);
    this.settling.delete(slotId);
    this.logger.info('game view closed for', slotId);
  }
}
