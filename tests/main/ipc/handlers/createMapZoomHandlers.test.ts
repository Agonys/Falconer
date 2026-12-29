import { createMapZoomHandlers } from '@main/ipc/handlers/createMapZoomHandlers';
import { Settings } from '@main/settings/Settings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { describe, expect, it, vi } from 'vitest';

describe('createMapZoomHandlers', () => {
  it("saves one character's zoom and keeps the others'", () => {
    const save = vi.fn();
    const settings = new Settings({ load: () => DEFAULT_APP_SETTINGS, save });
    const handlers = createMapZoomHandlers(settings);

    handlers['shell:save-map-zoom'].handle({ characterName: 'Aldric', cellSize: 20 });
    handlers['shell:save-map-zoom'].handle({ characterName: 'Brynja', cellSize: 8 });
    handlers['shell:save-map-zoom'].handle({ characterName: 'Aldric', cellSize: 30 });

    expect(handlers['shell:map-zooms'].handle(null)).toEqual({ Aldric: 30, Brynja: 8 });
    expect(save).toHaveBeenLastCalledWith({
      ...DEFAULT_APP_SETTINGS,
      mapZooms: { Aldric: 30, Brynja: 8 },
    });
  });
});
