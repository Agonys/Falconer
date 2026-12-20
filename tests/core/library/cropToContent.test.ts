import { cropToContent } from '@core/library/cropToContent';
import { describe, expect, it } from 'vitest';

/** A 4×4 frame with opaque pixels at the given places. */
function frame(...places: Array<[number, number]>): Uint8Array {
  const pixels = new Uint8Array(4 * 4 * 4);
  for (const [x, y] of places) pixels.set([9, 9, 9, 255], (y * 4 + x) * 4);

  return pixels;
}

const alphas = (pixels: Uint8Array) => Array.from(pixels.filter((_, index) => index % 4 === 3));

describe('cropToContent', () => {
  it('cuts every frame by one box, centred in a square', () => {
    const { frames, width, height } = cropToContent([frame([2, 3]), frame([3, 3])], 4, 4);

    expect([width, height]).toEqual([2, 2]);
    expect(frames.map(alphas)).toEqual([
      [255, 0, 0, 0],
      [0, 255, 0, 0],
    ]);
  });

  it('leaves one see-through pixel of a picture with nothing to see', () => {
    expect(cropToContent([frame()], 4, 4)).toEqual({
      frames: [new Uint8Array(4)],
      width: 1,
      height: 1,
    });
  });

  it('keeps the box’s own shape when asked', () => {
    const cut = cropToContent([frame([1, 2], [2, 2])], 4, 4, { isSquare: false });

    expect([cut.width, cut.height]).toEqual([2, 1]);
  });
});
