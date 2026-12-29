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
    camera.drag({ x: 10, y: 20 }, 28, -14);

    expect(camera.isAttached).toBe(false);

    expect(camera.centerOn({ x: 50, y: 50 })).toEqual({ x: 8, y: 21 });
  });

  it('follows the player again once attached', () => {
    const camera = new MapCamera();
    camera.drag({ x: 10, y: 20 }, 28, 0);
    camera.attach();

    expect(camera.isAttached).toBe(true);

    expect(camera.centerOn({ x: 50, y: 50 })).toEqual({ x: 50, y: 50 });
  });

  it('zooms within limits, and drags by the zoomed tile', () => {
    const camera = new MapCamera();
    camera.zoom(100);

    expect(camera.cellSize).toBe(40);

    camera.drag({ x: 10, y: 20 }, 80, 0);

    expect(camera.centerOn({ x: 0, y: 0 })).toEqual({ x: 8, y: 20 });

    camera.zoom(0.001);

    expect(camera.cellSize).toBe(3);
  });

  it('takes a kept zoom within the limits', () => {
    const camera = new MapCamera();
    camera.useCellSize(20);

    expect(camera.cellSize).toBe(20);

    camera.useCellSize(500);

    expect(camera.cellSize).toBe(40);
  });

  it('keeps the dragged spot on the same terrain, and follows on another', () => {
    const camera = new MapCamera();
    camera.showTerrain('thais');
    camera.drag({ x: 10, y: 20 }, 28, 0);
    camera.showTerrain('thais');

    expect(camera.isAttached).toBe(false);

    camera.showTerrain('venore');

    expect(camera.isAttached).toBe(true);
  });
});
