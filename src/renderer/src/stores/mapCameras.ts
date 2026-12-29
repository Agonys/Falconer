import { MapCamera } from '@renderer/screens/map/MapCamera';

/**
 * Each character's map camera (dragged spot, Follow and zoom), by character name, kept while the
 * app runs: a Map screen opened again, or shown for that character again, in any slot, looks
 * where it did.
 */
class MapCameras {
  private readonly cameras: Record<string, MapCamera> = {};

  reset(characterName: string): void {
    delete this.cameras[characterName];
  }

  get(characterName: string): MapCamera {
    this.cameras[characterName] ??= new MapCamera();

    return this.cameras[characterName];
  }
}

export const mapCameras = new MapCameras();
