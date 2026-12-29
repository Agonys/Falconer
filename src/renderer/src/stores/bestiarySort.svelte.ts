import { Logger } from '@renderer/utils/Logger';
import { type BestiarySortSettings, DEFAULT_BESTIARY_SORT } from '@shared/settings/bestiarySort';

/** How the Bestiary screen's monsters are ordered, as main keeps it. Only this window changes it. */
class BestiarySort {
  private read = $state.raw<BestiarySortSettings>(DEFAULT_BESTIARY_SORT);

  get current(): BestiarySortSettings {
    return this.read;
  }

  load(): void {
    window.falconer
      .invoke('shell:bestiary-sort', null)
      .then((sort) => {
        this.read = sort;
      })
      .catch((error: unknown) => Logger.error('bestiary sort not read', error));
  }

  change(changes: Partial<BestiarySortSettings>): void {
    const next = { ...this.read, ...changes };
    this.read = next;
    window.falconer
      .invoke('shell:save-bestiary-sort', next)
      .catch((error: unknown) => Logger.error('bestiary sort not saved', error));
  }
}

export const bestiarySort = new BestiarySort();
