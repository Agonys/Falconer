import { MapCamera } from '@renderer/screens/map/MapCamera';
import { describe, expect, it } from 'vitest';

describe('MapCamera', () => {
  it('follows the player until dragged', () => {
    const camera = new MapCamera();

    expect(camera.centerOn({ x: 10, y: 20 })).toEqual({ x: 10, y: 20 });
    expect(camera.centerOn({ x: 11, y: 20 })).toEqual({ x: 11, y: 20 });
  });

  it('stays where it was dragged, the ground going with the mouse', () => {
    const camera = new MapCamera();
    camera.drag({ x: 10, y: 20 }, 28, -14, 14);

    expect(camera.isAttached).toBe(false);

    expect(camera.centerOn({ x: 50, y: 50 })).toEqual({ x: 8, y: 21 });
  });

  it('follows the player again once attached', () => {
    const camera = new MapCamera();
    camera.drag({ x: 10, y: 20 }, 28, 0, 14);
    camera.attach();

    expect(camera.isAttached).toBe(true);

    expect(camera.centerOn({ x: 50, y: 50 })).toEqual({ x: 50, y: 50 });
  });
});
