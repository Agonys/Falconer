import { MapCamera } from '@renderer/screens/map/MapCamera';

/**
 * Each character's map camera (dragged spot, Follow and zoom), kept while the app runs: a Map
 * screen opened again, or shown for that character again, looks where it did.
 */
class MapCameras {
  private readonly cameras: Record<string, MapCamera> = {};

  reset(characterId: string): void {
    delete this.cameras[characterId];
  }

  get(characterId: string): MapCamera {
    this.cameras[characterId] ??= new MapCamera();

    return this.cameras[characterId];
  }
}

export const mapCameras = new MapCameras();
