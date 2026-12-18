import { Logger } from '@renderer/utils/Logger';
import type { Cyclopedia } from '@shared/views/Cyclopedia';
import type { ItemValues } from '@shared/views/ItemValues';

/** The game's Cyclopedia and prices, the same for every character. */
class CyclopediaStore {
  // Replaced whole: no deep proxies.
  private catalog = $state.raw<Cyclopedia | null>(null);
  private prices = $state.raw<ItemValues>({ npc: {}, auction: {} });
  private askedSlots = $state.raw<Record<string, boolean>>({});

  get all(): Cyclopedia | null {
    return this.catalog;
  }

  get values(): ItemValues {
    return this.prices;
  }

  /** The game was asked from this slot and hasn't answered. */
  isAsked(slotId: string): boolean {
    return this.askedSlots[slotId] ?? false;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:cyclopedia', ({ cyclopedia }) => {
      this.catalog = cyclopedia;
    });
  }

  /**
   * Only from a click of the player (`huntPages.open`): main sends the game at most one
   * `cyclopedia-request`, and none when it has the Cyclopedia. The prices come along.
   */
  request(slotId: string): void {
    window.falconer
      .invoke('game-views:cyclopedia', { slotId })
      .then(({ cyclopedia, values, isAsked }) => {
        if (cyclopedia) this.catalog = cyclopedia;
        this.prices = values;
        this.askedSlots = { ...this.askedSlots, [slotId]: isAsked };
      })
      .catch((error: unknown) => Logger.error('cyclopedia not read', error));
  }
}

export const cyclopedia = new CyclopediaStore();
