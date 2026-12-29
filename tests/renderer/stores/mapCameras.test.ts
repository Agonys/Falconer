import { mapCameras } from '@renderer/stores/mapCameras';
import { describe, expect, it } from 'vitest';

describe('mapCameras', () => {
  it("keeps each character's view apart", () => {
    mapCameras.get('Aldric').drag({ x: 10, y: 20 }, 28, 0);
    mapCameras.get('Aldric').zoom(2);

    expect(mapCameras.get('Brynja').isAttached).toBe(true);
    expect(mapCameras.get('Brynja').cellSize).toBe(14);
    expect(mapCameras.get('Aldric').centerOn({ x: 50, y: 50 })).toEqual({ x: 8, y: 20 });
    expect(mapCameras.get('Aldric').cellSize).toBe(28);
  });
});
