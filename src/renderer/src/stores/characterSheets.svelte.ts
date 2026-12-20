import { Logger } from '@renderer/utils/Logger';
import type { CharacterSheet } from '@shared/views/CharacterSheet';

/** The outfit and inventory each slot's own socket was told, for the Character screen. */
class CharacterSheets {
  // Whole sheets, replaced on each update: no deep proxies.
  private sheets = $state.raw<Record<string, CharacterSheet | null>>({});

  get(slotId: string): CharacterSheet | null {
    return this.sheets[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:character-sheet', ({ slotId, sheet }) =>
      this.set(slotId, sheet),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:character-sheet-view', { slotId })
      .then((sheet) => {
        if (sheet) this.set(slotId, sheet);
      })
      .catch((error: unknown) => Logger.error('character sheet not read', error));
  }

  private set(slotId: string, sheet: CharacterSheet | null): void {
    this.sheets = { ...this.sheets, [slotId]: sheet };
  }
}

export const characterSheets = new CharacterSheets();
