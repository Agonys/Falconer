import { workspace } from '@renderer/stores/workspace.svelte';
import { Logger } from '@renderer/utils/Logger';
import type { GameViewPlacement, ViewBounds } from '@shared/views/GameViewPlacement';
import type { Attachment } from 'svelte/attachments';
import { SvelteMap } from 'svelte/reactivity';

/** In two or four panes the page is zoomed out, as in Multiview (`GameViewPlacement.zoom`). */
const SPLIT_ZOOM = 0.5;

function toBounds(element: HTMLElement): ViewBounds {
  const { x, y, width, height } = element.getBoundingClientRect();

  return { x, y, width, height };
}

/**
 * Where the game pages go. Each regular character's page is a native view in main, drawn above
 * this window; the window only marks the area it covers, measures it and sends it on
 * (docs/layout.md, "What the panes demand of the code").
 */
class GameViewAreas {
  private readonly areas = new SvelteMap<string, HTMLElement>();

  /** Bumped whenever an area changes size: a window resize, the rail, a side panel. */
  private sizeChanges = $state(0);

  private readonly observer = new ResizeObserver(() => {
    this.sizeChanges += 1;
  });

  private lastSent = '';

  /** Marks the element a slot's game page covers. */
  track(slotId: string): Attachment<HTMLElement> {
    return (element) => {
      this.areas.set(slotId, element);
      this.observer.observe(element);

      return () => {
        this.observer.unobserve(element);
        if (this.areas.get(slotId) === element) this.areas.delete(slotId);
      };
    };
  }

  /**
   * Every slot keeps its page loaded from the start: the site's page (login form or character
   * list), then the game it goes on to. A character in minimal mode keeps it too, hidden (taken
   * over by our own socket), so switching back only needs entering again there; freeing it is
   * step G5. Only those with an area on screen show it. Settings and the Alt covers are
   * drawn over them by the overlay view. Run from an effect: it reads everything that moves an
   * area.
   */
  sync(): void {
    void this.sizeChanges;
    void workspace.paneSlotIds;
    void workspace.isRailCollapsed;
    // An Insight page in place of the panes: their areas are gone, the pages hide.
    void workspace.insightViewId;

    const zoom = workspace.isSplit ? SPLIT_ZOOM : 1;
    const placements: GameViewPlacement[] = workspace.slots.map((slot) => {
      const area = this.areas.get(slot.id);

      return { slotId: slot.id, bounds: area ? toBounds(area) : null, zoom };
    });

    const message = JSON.stringify(placements);
    if (message === this.lastSent) return;

    this.lastSent = message;
    window.falconer
      .invoke('game-views:place', placements)
      .catch((error: unknown) => Logger.error('game views could not be placed', placements, error));
  }
}

/**
 * The keyboard follows the focused pane into its game page (or back to the window), whatever
 * moved the focus: a tile, F1–F4, a click. Run from an effect, after `sync`.
 */
export function syncKeyboard(): void {
  const slotId = workspace.focusedSlotId;
  // Placed first (`sync`): behind an Insight page the game page is hidden, so the window takes it.
  void workspace.insightViewId;
  window.falconer
    .invoke('game-views:focus', { slotId })
    .catch((error: unknown) =>
      Logger.error('the keyboard could not follow the focus', slotId, error),
    );
}

export const gameViewAreas = new GameViewAreas();
