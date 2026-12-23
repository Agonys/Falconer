import { readAppearances, spriteIndex } from '@core/library/appearances';
import { decodeLzma } from '@core/library/lzma';
import { applyOutfitMask, outfitColor } from '@core/library/outfitColors';
import { decodeSpriteSheet, SHEET_SIZE } from '@core/library/spriteSheet';
import { describe, expect, it } from 'vitest';
import { SHEET_FILE, TEXT, TEXT_PROPERTIES, TEXT_STREAM } from './fixtures';
import { encodeMessage, field } from './protobufWriter';

const bytes = (base64: string) => new Uint8Array(Buffer.from(base64, 'base64'));

describe('decodeLzma', () => {
  it('unpacks a raw stream to its known size', () => {
    const out = decodeLzma(bytes(TEXT_STREAM), 0, TEXT_PROPERTIES, TEXT.length);

    expect(new TextDecoder().decode(out)).toBe(TEXT);
  });
});

describe('decodeSpriteSheet', () => {
  it('reads past the header, flips the rows, and leaves magenta see-through', () => {
    const { pixels } = decodeSpriteSheet(bytes(SHEET_FILE));
    const at = (x: number, y: number) => [
      ...pixels.subarray((y * SHEET_SIZE + x) * 4, (y * SHEET_SIZE + x) * 4 + 4),
    ];

    expect(at(0, 0)).toEqual([255, 0, 0, 255]);
    expect(at(1, 0)).toEqual([0, 0, 0, 0]);
    expect(at(32, 0)).toEqual([0, 255, 0, 255]);
    expect(at(0, 32)).toEqual([0, 0, 255, 128]);
    expect(at(5, 5)).toEqual([0, 0, 0, 0]);
  });
});

describe('readAppearances', () => {
  it('reads items and outfits with their names, sprites and animation', () => {
    const spriteInfo = encodeMessage([
      field(1, 4),
      field(4, 2),
      field(5, [10, 11, 12, 13, 14, 15, 16, 17]),
      field(6, encodeMessage([field(6, encodeMessage([field(1, 100), field(2, 200)]))])),
    ]);
    const outfit = encodeMessage([
      field(1, 130),
      field(2, encodeMessage([field(1, 0), field(3, spriteInfo)])),
    ]);
    const item = encodeMessage([
      field(1, 3428),
      field(2, encodeMessage([field(3, encodeMessage([field(5, 99)]))])),
      field(3, encodeMessage([field(7, 1)])),
      field(4, new TextEncoder().encode('tower shield')),
      field(5, new TextEncoder().encode('A shield.')),
    ]);
    const index = readAppearances(encodeMessage([field(1, item), field(2, outfit), field(9, 5)]));

    expect(index.item.get(3428)).toMatchObject({ name: 'tower shield', description: 'A shield.' });
    expect(index.item.get(3428)?.frameGroups[0].sprite.spriteIds).toEqual([99]);
    const info = index.outfit.get(130)?.frameGroups[0].sprite;
    expect(info).toMatchObject({
      patternWidth: 4,
      layers: 2,
      phases: [{ durationMin: 100, durationMax: 200 }],
    });
    // South (x 2), mask layer: the 6th sprite.
    if (!info) throw new Error('no outfit');
    expect(info.spriteIds[spriteIndex(info, { x: 2, layer: 1 })]).toBe(15);
  });
});

describe('outfit colours', () => {
  it('has greys every 19th, and hues between', () => {
    expect(outfitColor(0)).toEqual([255, 255, 255]);
    expect(outfitColor(114)).toEqual([36, 36, 36]);
    expect(outfitColor(132)).toEqual(outfitColor(132));
    expect(outfitColor(500)).toEqual([255, 255, 255]);
    const [red, green, blue] = outfitColor(82);
    expect(green).toBeGreaterThan(red);
    expect(green).toBeGreaterThan(blue);
  });

  it('tints only the masked parts', () => {
    const base = Uint8Array.from([200, 200, 200, 255, 200, 200, 200, 255]);
    // Pixel 1: red in the mask (body); pixel 2: nothing.
    const mask = Uint8Array.from([255, 0, 0, 255, 0, 0, 0, 0]);
    applyOutfitMask(base, mask, [0, 114, 0, 0]);

    expect([...base]).toEqual([28, 28, 28, 255, 200, 200, 200, 255]);
  });
});
