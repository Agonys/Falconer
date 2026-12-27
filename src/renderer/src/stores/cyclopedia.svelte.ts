import { Logger } from '@renderer/utils/Logger';
import type { Cyclopedia, ItemRequirement } from '@shared/views/Cyclopedia';
import type { ItemValues } from '@shared/views/ItemValues';

/** The game's Cyclopedia and prices, the same for every character. */
class CyclopediaStore {
  // Replaced whole: no deep proxies.
  private catalog = $state.raw<Cyclopedia | null>(null);
  private prices = $state.raw<ItemValues>({ npc: {}, auction: {} });
  private needs = $state.raw<Record<number, ItemRequirement>>({});
  private askedSlots = $state.raw<Record<string, boolean>>({});

  get all(): Cyclopedia | null {
    return this.catalog;
  }

  get values(): ItemValues {
    return this.prices;
  }

  get requirements(): Record<number, ItemRequirement> {
    return this.needs;
  }

  /** The game was asked from this slot and hasn't answered. */
  isAsked(slotId: string): boolean {
    return this.askedSlots[slotId] ?? false;
  }

  follow(): () => void {
    const stopCatalog = window.falconer.subscribe('game-views:cyclopedia', ({ cyclopedia }) => {
      this.catalog = cyclopedia;
    });
    const stopValues = window.falconer.subscribe('game-views:item-values', (values) => {
      this.prices = values;
    });

    return () => {
      stopCatalog();
      stopValues();
    };
  }

  /**
   * Only from a click of the player (`huntPages.open`): main sends the game at most one
   * `cyclopedia-request`, and none when it has the Cyclopedia.
   */
  request(slotId: string): void {
    window.falconer
      .invoke('game-views:cyclopedia', { slotId })
      .then(({ cyclopedia, values, requirements, isAsked }) => {
        if (cyclopedia) this.catalog = cyclopedia;
        this.prices = values;
        this.needs = requirements;
        this.askedSlots = { ...this.askedSlots, [slotId]: isAsked };
      })
      .catch((error: unknown) => Logger.error('cyclopedia not read', error));
  }
}

export const cyclopedia = new CyclopediaStore();
