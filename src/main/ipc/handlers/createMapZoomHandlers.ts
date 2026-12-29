import type { InvokeHandler } from '@main/ipc/InvokeHandler';
import type { Settings } from '@main/settings/Settings';
import { isMapZoom } from '@shared/settings/mapZooms';

interface MapZoomHandlers {
  'shell:map-zooms': InvokeHandler<'shell:map-zooms'>;
  'shell:save-map-zoom': InvokeHandler<'shell:save-map-zoom'>;
}

export function createMapZoomHandlers(settings: Settings): MapZoomHandlers {
  return {
    'shell:map-zooms': {
      isValidRequest: (request): request is null => request === null,
      handle: () => settings.current.mapZooms,
    },
    'shell:save-map-zoom': {
      isValidRequest: isMapZoom,
      handle: ({ characterName, cellSize }) => {
        const mapZooms = { ...settings.current.mapZooms, [characterName]: cellSize };
        settings.replace({ ...settings.current, mapZooms });

        return undefined;
      },
    },
  };
}
