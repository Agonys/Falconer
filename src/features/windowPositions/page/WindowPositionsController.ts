import { REMEMBERED_WINDOWS, type RememberedWindow } from '@features/windowPositions/shared';
import { BaseController } from '@page/BaseController';
import type { DomObserver } from '@page/dom/DomObserver';
import type { PageSettings } from '@page/PageSettings';
import type { PageWindowSpots } from './PageWindowSpots';
import { placeWindow, readSpot } from './windowSpot';

const HEADER_SELECTOR = 'header';
const CONTROL_SELECTOR = 'button, input, select, a';
/** After a window opens or the view changes size: the game may still place it once more. */
const RESTORE_AT_MS = [0, 50, 150, 300, 600];
/** The game's phone layout, where windows aren't moved. */
const SMALL_SCREEN_QUERY = '(max-width: 480px), (max-height: 480px)';
/** A smaller move is a click on the header, not a drag. */
const MIN_MOVE_PX = 1;

interface Drag {
  element: HTMLElement;
  name: RememberedWindow;
  left: number;
  top: number;
}

function isOpen(element: HTMLElement): boolean {
  return !element.hidden && element.offsetParent !== null;
}

/**
 * Windows the game forgets, and the inventory, open where they were left, at the same distance
 * from the map's edges at any view size, the same in every game view. See
 * src/features/windowPositions/README.md.
 */
export class WindowPositionsController extends BaseController {
  readonly name = 'windowPositions';

  private readonly smallScreen = matchMedia(SMALL_SCREEN_QUERY);
  private readonly openWindows = new WeakSet<HTMLElement>();
  private readonly restoreTimers = new Map<HTMLElement, number[]>();
  private drag: Drag | null = null;

  constructor(
    private readonly settings: PageSettings,
    private readonly spots: PageWindowSpots,
    private readonly domObserver: DomObserver,
  ) {
    super();
  }

  init(): void {
    this.domObserver.onChangedFrame(() => this.findOpenedWindows());
    document.addEventListener('pointerdown', this.handlePointerDown, true);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    window.addEventListener('resize', () => this.placeOpenWindows());
  }

  private isEnabled(): boolean {
    return this.settings.current.rememberWindowPositions && !this.smallScreen.matches;
  }

  private *trackedWindows(): Generator<[HTMLElement, RememberedWindow]> {
    for (const name of REMEMBERED_WINDOWS) {
      for (const element of document.querySelectorAll<HTMLElement>(`section.${name}`)) {
        yield [element, name];
      }
    }
  }

  private findOpenedWindows(): void {
    for (const [element, name] of this.trackedWindows()) {
      if (!isOpen(element)) {
        this.openWindows.delete(element);
        continue;
      }

      if (this.openWindows.has(element)) continue;

      this.openWindows.add(element);
      this.restore(element, name);
    }
  }

  private restore(element: HTMLElement, name: RememberedWindow): void {
    this.cancelRestore(element);
    const timers = RESTORE_AT_MS.map((delayMs) =>
      window.setTimeout(() => this.place(element, name), delayMs),
    );
    this.restoreTimers.set(element, timers);
  }

  private cancelRestore(element: HTMLElement): void {
    for (const timer of this.restoreTimers.get(element) ?? []) clearTimeout(timer);
    this.restoreTimers.delete(element);
  }

  private place(element: HTMLElement, name: RememberedWindow): void {
    const spot = this.spots.current[name];
    if (!spot || !this.isEnabled() || !isOpen(element) || this.drag?.element === element) return;

    placeWindow(element, spot);
  }

  /**
   * The view changed size: keep each window at its distance from the map's edges. The map
   * resizes after the view, and the game then moves windows it saves to its own pixels, so this
   * places them a few times, like after opening.
   */
  private placeOpenWindows(): void {
    for (const [element, name] of this.trackedWindows()) {
      if (isOpen(element)) this.restore(element, name);
    }
  }

  private findTrackedWindow(target: Element): [HTMLElement, RememberedWindow] | null {
    for (const [element, name] of this.trackedWindows()) {
      if (element.contains(target)) return [element, name];
    }

    return null;
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    const target = event.target;
    if (!(target instanceof Element) || event.button !== 0) return;
    if (!target.closest(HEADER_SELECTOR) || target.closest(CONTROL_SELECTOR)) return;

    const found = this.findTrackedWindow(target);
    if (!found) return;

    const [element, name] = found;
    const { left, top } = element.getBoundingClientRect();
    // A window you pick up stays where you put it.
    this.cancelRestore(element);
    this.drag = { element, name, left, top };
  };

  private readonly handlePointerUp = (): void => {
    const drag = this.drag;
    if (!drag) return;

    this.drag = null;
    // After the game has written its own last move.
    requestAnimationFrame(() => this.saveIfMoved(drag));
  };

  private saveIfMoved({ element, name, left, top }: Drag): void {
    const rect = element.getBoundingClientRect();
    const moved = Math.max(Math.abs(rect.left - left), Math.abs(rect.top - top));
    if (moved < MIN_MOVE_PX || !this.isEnabled() || !isOpen(element)) return;

    this.spots.save({ name, spot: readSpot(element) });
  }
}
