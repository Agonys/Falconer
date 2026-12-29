import { Logger } from '@renderer/utils/Logger';
import type { MapZooms } from '@shared/settings/mapZooms';

/** The wheel changes the zoom many times in a row: only where it stops is saved. */
const SAVE_DELAY_MS = 500;

/** Each character's Map zoom, as main keeps it between app runs. Only this window changes it. */
class KeptMapZooms {
  private read = $state.raw<MapZooms>({});
  private readonly saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

  of(characterName: string): number | null {
    return Object.hasOwn(this.read, characterName) ? this.read[characterName] : null;
  }

  load(): void {
    window.falconer
      .invoke('shell:map-zooms', null)
      .then((zooms) => {
        // A zoom changed while this was on its way is the newer one.
        this.read = { ...zooms, ...this.read };
      })
      .catch((error: unknown) => Logger.error('map zooms not read', error));
  }

  keep(characterName: string, cellSize: number): void {
    this.read = { ...this.read, [characterName]: cellSize };
    clearTimeout(this.saveTimers.get(characterName));
    this.saveTimers.set(
      characterName,
      setTimeout(() => this.save(characterName, cellSize), SAVE_DELAY_MS),
    );
  }

  private save(characterName: string, cellSize: number): void {
    window.falconer
      .invoke('shell:save-map-zoom', { characterName, cellSize })
      .catch((error: unknown) => Logger.error('map zoom not saved', error));
  }
}

export const mapZooms = new KeptMapZooms();
