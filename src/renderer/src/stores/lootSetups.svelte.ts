import { Logger } from '@renderer/utils/Logger';
import type { HuntSummary } from '@shared/views/HuntSummary';
import type { LootSetup } from '@shared/views/LootSetup';

/** Each slot's loot choices and hunt catalog, in either mode, as the game told them. */
class LootSetups {
  // Replaced whole on each update: no deep proxies.
  private setups = $state.raw<Record<string, LootSetup | null>>({});
  private catalogs = $state.raw<Record<string, HuntSummary[] | null>>({});

  get(slotId: string): LootSetup | null {
    return this.setups[slotId] ?? null;
  }

  huntsOf(slotId: string): HuntSummary[] | null {
    return this.catalogs[slotId] ?? null;
  }

  follow(): () => void {
    const stopSetups = window.falconer.subscribe('game-views:loot-setup', ({ slotId, setup }) => {
      this.setups = { ...this.setups, [slotId]: setup };
    });
    const stopHunts = window.falconer.subscribe('game-views:loot-hunts', ({ slotId, hunts }) => {
      this.catalogs = { ...this.catalogs, [slotId]: hunts };
    });

    return () => {
      stopSetups();
      stopHunts();
    };
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:loot-view', { slotId })
      .then(({ setup, hunts }) => {
        if (setup) this.setups = { ...this.setups, [slotId]: setup };
        if (hunts) this.catalogs = { ...this.catalogs, [slotId]: hunts };
      })
      .catch((error: unknown) => Logger.error('loot setup not read', error));
  }
}

export const lootSetups = new LootSetups();
