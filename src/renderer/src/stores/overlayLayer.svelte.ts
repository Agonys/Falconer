import { arrangement } from '@renderer/stores/arrangement.svelte';
import { changelogStore } from '@renderer/stores/changelog.svelte';
import { settingsStore } from '@renderer/stores/settings.svelte';
import { workspace } from '@renderer/stores/workspace.svelte';
import { Logger } from '@renderer/utils/Logger';
import type { OverlayState } from '@shared/overlay/OverlayState';
import type { ViewBounds } from '@shared/views/GameViewPlacement';
import type { Attachment } from 'svelte/attachments';
import { SvelteMap } from 'svelte/reactivity';

const NONE: OverlayState = { kind: 'none' };

function measure(element: HTMLElement): ViewBounds {
  const { x, y, width, height } = element.getBoundingClientRect();

  return { x, y, width, height };
}

/**
 * What the overlay view shows above the game views (docs/layout.md): Settings, or the Alt covers
 * over the panes. This window decides it and measures the panes for it; main places the overlay.
 */
class OverlayLayer {
  /** A modal of the overlay covers the window, as main says: "Close the app?" is main's alone. */
  isModalShown = $state(false);

  private area: HTMLElement | null = $state(null);

  private readonly panes = new SvelteMap<string, HTMLElement>();

  /** Bumped whenever the panes' area changes size. */
  private sizeChanges = $state(0);

  private readonly observer = new ResizeObserver(() => {
    this.sizeChanges += 1;
  });

  private lastSent = JSON.stringify(NONE);

  /** Marks the element holding all the panes. */
  trackArea(): Attachment<HTMLElement> {
    return (element) => {
      this.area = element;
      this.observer.observe(element);

      return () => {
        this.observer.unobserve(element);
        if (this.area === element) this.area = null;
      };
    };
  }

  /** Marks one slot's pane. */
  trackPane(slotId: string): Attachment<HTMLElement> {
    return (element) => {
      this.panes.set(slotId, element);

      return () => {
        if (this.panes.get(slotId) === element) this.panes.delete(slotId);
      };
    };
  }

  /** Run from an effect: it reads everything that changes what the overlay shows. */
  sync(): void {
    void this.sizeChanges;
    void workspace.paneSlotIds;

    const state = this.decide();
    const message = JSON.stringify(state);
    if (message === this.lastSent) return;

    this.lastSent = message;
    window.falconer
      .invoke('shell:set-overlay', state)
      .catch((error: unknown) => Logger.error('the overlay could not be set', state, error));
  }

  private decide(): OverlayState {
    if (changelogStore.isOpen) return { kind: 'changelog' };
    if (settingsStore.isOpen) return { kind: 'settings' };

    const isArranging = arrangement.isAltHeld && workspace.isSplit;
    if (!isArranging || !this.area) return NONE;

    const area = measure(this.area);
    const panes = workspace.paneSlots.flatMap((slot) => {
      const element = this.panes.get(slot.id);
      if (!element) return [];

      const { x, y, width, height } = measure(element);
      const accountName = slot.isLoggedIn ? (slot.rememberedName ?? 'Logged in') : 'Not logged in';
      const name = slot.character?.name ?? accountName;

      return [{ slotId: slot.id, name, bounds: { x: x - area.x, y: y - area.y, width, height } }];
    });

    return { kind: 'arrange', area, panes };
  }
}

export const overlayLayer = new OverlayLayer();
