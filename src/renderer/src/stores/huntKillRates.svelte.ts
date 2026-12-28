import { Logger } from '@renderer/utils/Logger';
import type { HuntKillRates } from '@shared/views/HuntKillRates';

/**
 * Each character's kill rates and laps as last read, kept while the app runs: the Route page opened
 * again draws at once. They are the app's own figures, nothing goes to the game.
 */
class HuntKillRatesStore {
  private read = $state.raw<Record<string, HuntKillRates>>({});

  /** null: not read yet, which is not the same as nothing measured. */
  get(characterId: string): HuntKillRates | null {
    return this.read[characterId] ?? null;
  }

  /** A failed read keeps what was read before; with none it counts as nothing measured. */
  load(characterId: string, characterName: string): void {
    window.falconer
      .invoke('hunt-rates:view', { character: characterName })
      .then((rates) => this.set(characterId, rates))
      .catch((error: unknown) => {
        Logger.error('kill rates not read', error);
        if (!this.read[characterId]) this.set(characterId, {});
      });
  }

  private set(characterId: string, rates: HuntKillRates): void {
    this.read = { ...this.read, [characterId]: rates };
  }
}

export const huntKillRates = new HuntKillRatesStore();
