import { Logger } from '@renderer/utils/Logger';

/** Asked together: a list that shows ten items asks once. */
const BATCH_DELAY_MS = 20;

/**
 * The game's item names (`great mana potion`), asked from main's library the first time an
 * item is shown and kept for the run. Unknown until the answer comes: null.
 */
class ItemNames {
  private names = $state<Record<number, string>>({});
  private readonly asked = new Set<number>();
  private pending: number[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;

  get(itemId: number): string | null {
    if (!this.asked.has(itemId)) {
      this.asked.add(itemId);
      this.pending.push(itemId);
      this.timer ??= setTimeout(() => this.ask(), BATCH_DELAY_MS);
    }

    return this.names[itemId] ?? null;
  }

  private ask(): void {
    const ids = this.pending;
    this.pending = [];
    this.timer = null;
    window.falconer
      .invoke('library:item-names', { ids })
      .then((names) => {
        this.names = { ...this.names, ...names };
      })
      .catch((error: unknown) => {
        Logger.warn('item names not read', error);
        for (const id of ids) this.asked.delete(id);
      });
  }
}

export const itemNames = new ItemNames();
