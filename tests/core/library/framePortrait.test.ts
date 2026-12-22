import { framePortrait, PORTRAIT_SIZE } from '@core/library/framePortrait';
import { describe, expect, it } from 'vitest';

const TILE = 64;

/** A tile with one opaque block, its corners given. */
function tileWithBlock(left: number, top: number, right: number, bottom: number): Uint8Array {
  const pixels = new Uint8Array(TILE * TILE * 4);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) pixels.set([9, 9, 9, 255], (y * TILE + x) * 4);
  }

  return pixels;
}

const alphaAt = (pixels: Uint8Array, x: number, y: number) =>
  pixels[(y * PORTRAIT_SIZE + x) * 4 + 3];

describe('framePortrait', () => {
  it('shows a 22 pixel square around the head, four times as large', () => {
    // 10 wide, 32 tall: the square starts 7 left of the block and 2 above it.
    const portrait = framePortrait(tileWithBlock(30, 20, 39, 51), TILE, TILE);

    expect(portrait.length).toBe(PORTRAIT_SIZE * PORTRAIT_SIZE * 4);
    expect(alphaAt(portrait, 7 * 4 - 1, 2 * 4)).toBe(0);
    expect(alphaAt(portrait, 7 * 4, 2 * 4)).toBe(255);
    expect(alphaAt(portrait, 7 * 4, 2 * 4 - 1)).toBe(0);
    expect(alphaAt(portrait, 17 * 4 - 1, PORTRAIT_SIZE - 1)).toBe(255);
    expect(alphaAt(portrait, 17 * 4, PORTRAIT_SIZE - 1)).toBe(0);
  });

  it('leaves a picture with nothing to see see-through', () => {
    const portrait = framePortrait(new Uint8Array(TILE * TILE * 4), TILE, TILE);

    expect(portrait.every((byte) => byte === 0)).toBe(true);
  });
});
