import { Logger } from '@renderer/utils/Logger';
import type { LootColorSettings } from '@shared/settings/lootColors';

/** Settings → Loot, as main has it: the Character screen colours its items by it. */
class LootColors {
  /** null until main said. */
  settings = $state.raw<LootColorSettings | null>(null);

  follow(): () => void {
    const unsubscribe = window.falconer.subscribe('shell:loot-colors-changed', (settings) => {
      this.settings = settings;
    });
    window.falconer
      .invoke('shell:loot-colors', null)
      .then((settings) => {
        this.settings = settings;
      })
      .catch((error: unknown) => Logger.error('loot colours not read', error));

    return unsubscribe;
  }
}

export const lootColors = new LootColors();
