import type { LootClick } from '@core/dispatch/LootClick';
import type { WindowSpots } from '@features/windowPositions/shared';
import type { SiteAccess } from '@main/game/createSiteAccess';
import { Logger } from '@main/logging/Logger';
import type { PageNotice } from '@shared/notifications/inAppNotifications';
import type { GameViewSettings } from '@shared/settings/AppSettings';
import type { GameViewPlacement, ViewBounds } from '@shared/views/GameViewPlacement';

/** What `GameViews` needs from one native view. */
export interface GameView {
  /** Its page's `webContents.id`, to know a message comes from a game page. */
  pageId: number;
  /** Whether the page has finished its first load: before that it has nothing to hide. */
  hasLoaded(): boolean;
  /** Resolves once the page's first load has finished or failed, or the page is gone. */
  whenLoaded(): Promise<void>;
  setBounds(bounds: ViewBounds): void;
  setVisible(isVisible: boolean): void;
  setZoom(zoom: number): void;
  /** Above the other game views (still under the covers and the overlay). */
  bringToFront(): void;
  /** Below every other view in the window: hidden by any game view over it. */
  sendToBack(): void;
  /**
   * Resolves once the page has the view's size at its zoom and has drawn `frameCount` frames at
   * it, or after `timeoutMs`; at once if the page is gone.
   */
  waitForSize(frameCount: number, timeoutMs: number): Promise<void>;
  /** For the debug log: resolves once the page has drawn its next frame, or after `timeoutMs`. */
  waitForNextFrame(timeoutMs: number): Promise<void>;
  /** Passes changed settings to the page's tweaks. */
  applySettings(settings: GameViewSettings): void;
  /** Passes the window spots to the page's tweaks. */
  applyWindowSpots(spots: WindowSpots): void;
  /** Draws these in-app notification cards in the page. */
  showNotices(notices: PageNotice[]): void;
  /** Whether the page has the keyboard. */
  isFocused(): boolean;
  /** Gives the page the keyboard. */
  focus(): void;
  /** Loads the page again, as the browser's reload does. */
  reload(): void;
  /** The site through this view's page: API calls, files (`createSiteAccess`). */
  readonly site: SiteAccess;
  /** One message for one click on a loot choice, sent by the page. False: not sent. */
  clickLoot(click: LootClick): Promise<boolean>;
  /** The click on a hunt's star, sent by the page. False: not sent. */
  setHuntFavorite(huntId: string, isFavorite: boolean): Promise<boolean>;
  /** Closes the page and takes the view off the window. */
  destroy(): void;
}

/** What the covers page draws above the game views. */
export interface Covers {
  /** Solid boxes in the app's background colour; none hides the covers. */
  areas: ViewBounds[];
  /** Cut out of the boxes: game views that must still show through. */
  holes: ViewBounds[];
  /** A spinner in the middle of each. */
  spinners: ViewBounds[];
}

const NO_COVERS: Covers = { areas: [], holes: [], spinners: [] };

export interface GameViewsWindow {
  createView(slotId: string): GameView;
  /** Gives the keyboard back to the window's own page. */
  focusShell(): void;
  /** Draws these covers above the game views, resolved once drawn; no areas hides them. */
  cover(covers: Covers): Promise<void>;
  /** Puts the covers and the overlay back above a game view brought to the front. */
  keepOnTop(): void;
}

/** Frames a page draws at its new size before its cover goes (as in Multiview). */
const READY_FRAMES = 3;
/** The cover goes after this long anyway (Multiview's `OVERVIEW_LOADING.TIMEOUT_MS`). */
const READY_TIMEOUT_MS = 1500;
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

function isSizeJump(from: ViewBounds, to: ViewBounds): boolean {
  const changed = (before: number, after: number): boolean =>
    Math.abs(after - before) > before * SIZE_JUMP_RATIO;

  return changed(from.width, to.width) || changed(from.height, to.height);
}

function elapsedMs(startedAt: number): number {
  return Math.round(performance.now() - startedAt);
}

/** The smallest box around them all: the game area, with the gaps between its tiles. */
function enclose(boxes: ViewBounds[]): ViewBounds {
  const left = Math.min(...boxes.map(({ x }) => x));
  const top = Math.min(...boxes.map(({ y }) => y));
  const right = Math.max(...boxes.map(({ x, width }) => x + width));
  const bottom = Math.max(...boxes.map(({ y, height }) => y + height));

  return { x: left, y: top, width: right - left, height: bottom - top };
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
  /** Shown at a new size or zoom, or shown again: the layout changed under it. */
  isResized: boolean;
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
 * A view never shows while it loads or changes size: its page lays itself out again and the map
 * is black until it has drawn. So it gets a cover with a spinner over its pane first, and the
 * cover goes once the page has drawn at the new size, as in Multiview:
 * - first load: each tile stays covered until its page has loaded and drawn;
 * - a layout change (to the tiles): each tile is covered, every view changes size behind its
 *   cover, and all show again together;
 * - from the tiles to one pane: the chosen view grows at the bottom of the stack, hidden by the
 *   other tiles, with a spinner over its own tile; once drawn it goes on top under a cover,
 *   which goes once it has drawn there too;
 * - in one pane, the other views wait behind the shown one at its size: switching between them
 *   only brings one to the front.
 *
 * See docs/layout.md, "Switching without flicker".
 */
export class GameViews {
  private readonly views = new Map<string, PlacedView>();

  /** The slots whose view is still loading or getting its new size under a cover. */
  private readonly settling = new Map<string, ViewBounds>();

  /** While a layout change settles: its tiles are shown again all at once. */
  private isLayoutChange = false;

  /** While a view grows behind the tiles: what covers its tile and the gaps. */
  private growing: Covers | null = null;

  /** Bumped on every placement: only the latest one moves on after a wait. */
  private placementCount = 0;

  /** The focused pane's slot, as the window last said. */
  private focusedSlotId: string | null = null;

  /** The focused pane's page wasn't on screen yet when asked: it takes the keyboard once it is. */
  private isKeyboardAwaited = false;

  constructor(private readonly window: GameViewsWindow) {}

  /**
   * Resolves once the covers this placement needed are gone. A newer placement that comes while
   * this one waits replaces it.
   */
  async place(placements: GameViewPlacement[]): Promise<void> {
    const placement = ++this.placementCount;
    const listed = new Set(placements.map(({ slotId }) => slotId));
    for (const slotId of [...this.views.keys()]) {
      if (!listed.has(slotId)) this.close(slotId);
    }

    const wasSettling = this.settling.size > 0;
    const shown = placements.filter(({ bounds }) => bounds !== null);
    // One game page on screen at full zoom: the others wait behind it, at its size.
    const standby =
      shown.length === 1 && shown[0].zoom === 1 && shown[0].bounds
        ? roundBounds(shown[0].bounds)
        : null;
    const moves = placements.map((placement) => this.planMove(placement, standby));
    const front = moves.find(({ role }) => role === 'shown');

    const tiles = standby && front && !wasSettling ? this.otherTiles(front, moves) : [];
    if (front && tiles.length > 0) {
      await this.growBehind(placement, front, moves, tiles);
      return;
    }

    this.growing = null;
    if (this.settling.size === 0) this.isLayoutChange = false;
    else if (moves.some(({ isResized }) => isResized)) this.isLayoutChange = true;

    // Nothing moves until its new place is covered on screen. In a layout change the gaps
    // between the tiles are covered too: a view still in its old, bigger place shows there.
    const covers = this.currentCovers();
    const withGaps =
      this.isLayoutChange && covers.areas.length > 0
        ? { ...covers, areas: [this.gapArea(moves, covers.areas), ...covers.areas] }
        : covers;
    if (this.settling.size > 0) {
      await this.window.cover(withGaps);
      if (placement !== this.placementCount) return;
    }

    const movedAt = performance.now();
    for (const move of moves) this.applyMove(move);
    const hasRoleChange = moves.some(({ placed, role }) => placed.role !== role);
    const isSwitch = Boolean(standby && front && hasRoleChange);
    if (front && isSwitch) {
      front.placed.view.bringToFront();
      this.window.keepOnTop();
    }
    for (const move of moves) move.placed.role = move.role;
    this.handAwaitedKeyboard();
    if (front && isSwitch) void this.logSwitchDrawn(front, movedAt);

    // A view can't draw outside its bounds: once a frame with the moved views has been drawn
    // (the covers page draws in the same window), the gaps show the window's own tile borders.
    if (withGaps !== covers) {
      await this.window.cover(withGaps);
      if (placement !== this.placementCount) return;
    }
    // Moved: only the new places stay covered.
    if (this.settling.size > 0) void this.window.cover(this.currentCovers());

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
    this.isKeyboardAwaited = view !== undefined && placed?.role !== 'shown';
    if (view && placed.role === 'shown') {
      if (view.isFocused()) return;

      const startedAt = performance.now();
      view.focus();
      Logger.debug(`${slotId}: its game page took the keyboard in ${elapsedMs(startedAt)} ms`);
      return;
    }

    this.window.focusShell();
  }

  /** A placement put the awaited page on screen. */
  private handAwaitedKeyboard(): void {
    if (!this.isKeyboardAwaited || !this.focusedSlotId) return;
    if (this.views.get(this.focusedSlotId)?.role !== 'shown') return;

    this.focus(this.focusedSlotId);
  }

  /** Ctrl+R: the slot's game page loads again; nothing for a slot without one. */
  reload(slotId: string): void {
    const view = this.views.get(slotId)?.view;
    if (!view) return;

    Logger.info(`${slotId}: reloading its game page`);
    view.reload();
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

  showNotices(slotId: string, notices: PageNotice[]): void {
    this.views.get(slotId)?.view.showNotices(notices);
  }

  /** The focused pane's slot; null before the window has said. */
  get focused(): string | null {
    return this.focusedSlotId;
  }

  /** Whether this page is one of the game views'. */
  ownsPage(pageId: number): boolean {
    return [...this.views.values()].some(({ view }) => view.pageId === pageId);
  }

  /** Every open view's way to the site, by slot. */
  sites(): Array<{ slotId: string; site: SiteAccess }> {
    return [...this.views].map(([slotId, { view }]) => ({ slotId, site: view.site }));
  }

  /** The player's click on a loot choice, for a character in its game page. */
  async clickLoot(slotId: string, click: LootClick): Promise<boolean> {
    return (await this.views.get(slotId)?.view.clickLoot(click)) ?? false;
  }

  /** The player's click on a hunt's star, for a character in its game page. */
  async setHuntFavorite(slotId: string, huntId: string, isFavorite: boolean): Promise<boolean> {
    const view = this.views.get(slotId)?.view;

    return (await view?.setHuntFavorite(huntId, isFavorite)) ?? false;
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
      return { slotId, placed, role: 'hidden', target: null, zoom: placed.zoom, isResized: false };
    }

    const role: Role = bounds ? 'shown' : 'standby';
    const targetZoom = bounds ? zoom : 1;
    const isLoading = !placed.view.hasLoaded();
    const isResized =
      role === 'shown' &&
      !isLoading &&
      placed.bounds !== null &&
      (placed.role === 'hidden' || placed.zoom !== targetZoom || isSizeJump(placed.bounds, target));
    if (role !== 'shown') this.settling.delete(slotId);
    else if (isLoading || isResized || this.settling.has(slotId)) this.settling.set(slotId, target);

    return { slotId, placed, role, target, zoom: targetZoom, isResized };
  }

  /**
   * Going from the tiles to one pane: the other tiles' views still showing, which can hide the
   * chosen one while it grows. None if it isn't coming from a tile.
   */
  private otherTiles(front: Move, moves: Move[]): ViewBounds[] {
    if (!front.isResized || front.placed.role !== 'shown') return [];

    return moves.flatMap(({ placed }) =>
      placed !== front.placed &&
      placed.role === 'shown' &&
      placed.bounds !== null &&
      placed.view.hasLoaded()
        ? [placed.bounds]
        : [],
    );
  }

  /**
   * The chosen view grows to its new size at the bottom of the stack, behind the other tiles,
   * with a spinner over its own tile and the gaps covered; once drawn it goes on top in one step
   * and the others take their places behind it (Multiview's `growBehindOverview`).
   */
  private async growBehind(
    placement: number,
    front: Move,
    moves: Move[],
    tiles: ViewBounds[],
  ): Promise<void> {
    const { placed } = front;
    const tile = placed.bounds ?? front.target;
    if (!tile || !front.target) return;

    this.isLayoutChange = false;
    this.growing = {
      areas: [enclose([tile, front.target, ...tiles])],
      holes: tiles,
      spinners: [tile],
    };
    await this.window.cover(this.growing);
    if (placement !== this.placementCount) return;

    const started = Date.now();
    placed.view.sendToBack();
    this.applyMove(front);
    await this.waitUntilReady(placed.view);
    if (placement !== this.placementCount) return;

    // Drawn at the bottom of the stack isn't drawn on screen: Chromium may not have shown a
    // frame of it at its new size yet. So it goes on top under a cover, which stays until it has
    // drawn there, the game's map included.
    this.growing = { areas: [front.target], holes: [], spinners: [front.target] };
    await this.window.cover(this.growing);
    if (placement !== this.placementCount) return;

    placed.view.bringToFront();
    this.window.keepOnTop();
    for (const move of moves) {
      if (move !== front) this.applyMove(move);
    }
    for (const move of moves) move.placed.role = move.role;
    await placed.view.waitForSize(READY_FRAMES, READY_TIMEOUT_MS);
    if (placement !== this.placementCount) return;

    this.settling.delete(front.slotId);
    this.growing = null;
    void this.window.cover(this.currentCovers());
    Logger.info(`game view grew behind the tiles in ${Date.now() - started} ms`, front.slotId);
  }

  /**
   * In one pane, another slot's view came to the front: how long moving the views took, and when
   * its page drew its next frame (a page kept behind may be slow to draw again).
   */
  private async logSwitchDrawn(front: Move, movedAt: number): Promise<void> {
    const movedMs = elapsedMs(movedAt);
    await front.placed.view.waitForNextFrame(READY_TIMEOUT_MS);
    Logger.debug(`${front.slotId}: game view to the front`, {
      movedMs,
      drawnMs: elapsedMs(movedAt),
    });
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

  /** Around the new tiles and the places the views leave: the gaps between them included. */
  private gapArea(moves: Move[], tiles: ViewBounds[]): ViewBounds {
    const leaving = moves.flatMap(({ placed }) =>
      placed.role === 'shown' && placed.bounds ? [placed.bounds] : [],
    );

    return enclose([...tiles, ...leaving]);
  }

  /** What the covers page draws now. */
  private currentCovers(): Covers {
    if (this.growing) return this.growing;

    const settling = [...this.settling.values()];
    if (settling.length === 0) return NO_COVERS;

    return { areas: settling, holes: [], spinners: settling };
  }

  /** Once the page has loaded, if it was still loading, and has drawn at its size. */
  private async waitUntilReady(view: GameView): Promise<void> {
    if (!view.hasLoaded()) await view.whenLoaded();
    await view.waitForSize(READY_FRAMES, READY_TIMEOUT_MS);
  }

  /**
   * Each tile's cover goes once its view is ready; after a layout change, all go together once
   * every view is.
   */
  private async uncoverWhenReady(placement: number): Promise<void> {
    if (this.settling.size === 0) {
      this.isLayoutChange = false;
      void this.window.cover(NO_COVERS);
      return;
    }

    const started = Date.now();
    const slotIds = [...this.settling.keys()];
    await Promise.all(
      slotIds.map(async (slotId) => {
        const view = this.views.get(slotId)?.view;
        if (view) await this.waitUntilReady(view);
        // A newer placement waits for its own, and takes the covers away then.
        if (placement !== this.placementCount || this.isLayoutChange) return;

        this.settling.delete(slotId);
        void this.window.cover(this.currentCovers());
      }),
    );
    if (placement !== this.placementCount) return;

    this.settling.clear();
    this.isLayoutChange = false;
    void this.window.cover(NO_COVERS);
    Logger.info(`game views ready under covers in ${Date.now() - started} ms`, slotIds);
  }

  private open(slotId: string): PlacedView {
    const placed: PlacedView = {
      view: this.window.createView(slotId),
      role: 'hidden',
      bounds: null,
      zoom: 1,
    };
    this.views.set(slotId, placed);
    Logger.info('game view opened for', slotId);

    return placed;
  }

  private close(slotId: string): void {
    const view = this.views.get(slotId)?.view;
    if (!view) return;

    if (view.isFocused()) this.window.focusShell();
    view.destroy();
    this.views.delete(slotId);
    this.settling.delete(slotId);
    Logger.info('game view closed for', slotId);
  }
}
