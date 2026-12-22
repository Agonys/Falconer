import { mapCameras } from '@renderer/stores/mapCameras';
import { describe, expect, it } from 'vitest';

describe('mapCameras', () => {
  it("keeps each character's view apart", () => {
    mapCameras.get('first').drag({ x: 10, y: 20 }, 28, 0);
    mapCameras.get('first').zoom(2);

    expect(mapCameras.get('second').isAttached).toBe(true);
    expect(mapCameras.get('second').cellSize).toBe(14);
    expect(mapCameras.get('first').centerOn({ x: 50, y: 50 })).toEqual({ x: 8, y: 20 });
    expect(mapCameras.get('first').cellSize).toBe(28);
  });
});
