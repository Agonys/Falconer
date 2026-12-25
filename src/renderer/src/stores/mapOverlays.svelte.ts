import { Logger } from '@renderer/utils/Logger';
import {
  DEFAULT_MAP_OVERLAYS,
  type MapOverlay,
  type MapOverlaySettings,
} from '@shared/settings/mapOverlays';

/** What the Map shows on top of the map, as main keeps it. Only this window changes it. */
class MapOverlays {
  /** null until main said: nothing hidden flashes up first. */
  private read = $state.raw<MapOverlaySettings | null>(null);

  isShown(overlay: MapOverlay): boolean {
    return this.read?.[overlay] ?? false;
  }

  load(): void {
    window.falconer
      .invoke('shell:map-overlays', null)
      .then((overlays) => {
        this.read = overlays;
      })
      .catch((error: unknown) => Logger.error('map overlays not read', error));
  }

  set(overlay: MapOverlay, isShown: boolean): void {
    const next = { ...(this.read ?? DEFAULT_MAP_OVERLAYS), [overlay]: isShown };
    this.read = next;
    window.falconer
      .invoke('shell:save-map-overlays', next)
      .catch((error: unknown) => Logger.error('map overlays not saved', error));
  }
}

export const mapOverlays = new MapOverlays();
