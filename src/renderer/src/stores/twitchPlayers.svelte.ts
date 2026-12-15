import { workspace } from '@renderer/stores/workspace.svelte';
import { Logger } from '@renderer/utils/Logger';
import type { ViewBounds } from '@shared/views/GameViewPlacement';
import type { TwitchPlayerPlacement, TwitchPlayerState } from '@shared/views/TwitchPlayerState';
import type { Attachment } from 'svelte/attachments';
import { SvelteMap } from 'svelte/reactivity';

function toBounds(element: HTMLElement): ViewBounds {
  const { x, y, width, height } = element.getBoundingClientRect();

  return { x, y, width, height };
}

/**
 * Minimal mode's Twitch players, one per minimal slot in the game (`TwitchPlayers` in main).
 * Each is a native view over a spot in its own pane's corner, marked and measured here as the
 * game pages' areas are; minimized, or with its pane off screen, it plays out of sight.
 */
class TwitchPlayersStore {
  states = $state<Record<string, TwitchPlayerState>>({});
  /** Minimized to its icon in the pane's corner, by slot: for this run. */
  minimized = $state<Record<string, boolean>>({});

  private readonly spots = new SvelteMap<string, HTMLElement>();
  private sizeChanges = $state(0);
  private readonly observer = new ResizeObserver(() => {
    this.sizeChanges += 1;
  });
  private lastSent = '';

  isOpen(slotId: string): boolean {
    return this.states[slotId]?.isOpen === true;
  }

  isPlaying(slotId: string): boolean {
    return this.states[slotId]?.isPlaying === true;
  }

  toggleMinimized(slotId: string): void {
    this.minimized[slotId] = !this.minimized[slotId];
    Logger.info(`${slotId}: Twitch player ${this.minimized[slotId] ? 'minimized' : 'shown'}`);
  }

  /** Marks the spot the slot's player covers. */
  track(slotId: string): Attachment<HTMLElement> {
    return (element) => {
      this.spots.set(slotId, element);
      this.observer.observe(element);

      return () => {
        this.observer.unobserve(element);
        if (this.spots.get(slotId) === element) this.spots.delete(slotId);
      };
    };
  }

  /** Sends where each open player goes. Run from an effect: it reads everything that moves one. */
  sync(): void {
    void this.sizeChanges;
    void workspace.paneSlotIds;
    void workspace.layoutId;
    void workspace.isRailCollapsed;
    void workspace.insightViewId;

    const placements: TwitchPlayerPlacement[] = Object.values(this.states)
      .filter((state) => state.isOpen)
      .map(({ slotId }) => {
        const spot = this.spots.get(slotId);

        return { slotId, bounds: spot && !this.minimized[slotId] ? toBounds(spot) : null };
      });
    const message = JSON.stringify(placements);
    if (message === this.lastSent) return;

    this.lastSent = message;
    window.falconer
      .invoke('twitch-player:place', placements)
      .catch((error: unknown) => Logger.error('Twitch players could not be placed', error));
  }

  follow(): () => void {
    const stop = window.falconer.subscribe('twitch-player:state-changed', (state) => {
      this.states[state.slotId] = state;
    });
    window.falconer
      .invoke('twitch-player:states', null)
      .then((states) => {
        for (const state of states) this.states[state.slotId] ??= state;
      })
      .catch((error: unknown) => Logger.error('Twitch players not read', error));

    return stop;
  }
}

export const twitchPlayers = new TwitchPlayersStore();
