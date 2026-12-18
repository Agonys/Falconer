import { Logger } from '@renderer/utils/Logger';
import type { HuntSummary } from '@shared/views/HuntSummary';

/**
 * The hunt catalog each slot's own socket was told, kept while the app runs: a Hunt screen
 * opened again draws its list at once.
 */
class HuntLists {
  // Whole lists, replaced on each update: no deep proxies.
  private lists = $state.raw<Record<string, HuntSummary[]>>({});

  get(slotId: string): HuntSummary[] | null {
    return this.lists[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:hunt-list', ({ slotId, hunts }) =>
      this.set(slotId, hunts),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:hunts', { slotId })
      .then((hunts) => {
        if (hunts) this.set(slotId, hunts);
      })
      .catch((error: unknown) => Logger.error('hunt list not read', error));
  }

  private set(slotId: string, hunts: HuntSummary[]): void {
    this.lists = { ...this.lists, [slotId]: hunts };
  }
}

export const huntLists = new HuntLists();
