import { Logger } from '@renderer/utils/Logger';

/** Asked together: a list that shows ten items asks once. */
const BATCH_DELAY_MS = 20;

/**
 * Texts of the game's items, asked from main's library the first time one is shown and kept
 * for the run. Unknown until the answer comes, or with none to say: null.
 */
export class ItemTexts {
  private texts = $state<Record<number, string>>({});
  private readonly asked = new Set<number>();
  private pending: number[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly channel: 'library:item-names' | 'library:item-descriptions') {}

  get(itemId: number): string | null {
    if (!this.asked.has(itemId)) {
      this.asked.add(itemId);
      this.pending.push(itemId);
      this.timer ??= setTimeout(() => this.ask(), BATCH_DELAY_MS);
    }

    return this.texts[itemId] ?? null;
  }

  private ask(): void {
    const ids = this.pending;
    this.pending = [];
    this.timer = null;
    window.falconer
      .invoke(this.channel, { ids })
      .then((texts) => {
        this.texts = { ...this.texts, ...texts };
      })
      .catch((error: unknown) => {
        Logger.warn(`${this.channel} not read`, error);
        for (const id of ids) this.asked.delete(id);
      });
  }
}
