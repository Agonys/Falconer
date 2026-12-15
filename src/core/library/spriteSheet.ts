import { decodeLzma } from './lzma';

/** Every sheet is 384×384 pixels, whatever the size of its sprites. */
export const SHEET_SIZE = 384;
const BMP_HEADER_BYTES = 122;
const SHEET_BMP_BYTES = SHEET_SIZE * SHEET_SIZE * 4 + BMP_HEADER_BYTES;

/** Sprite size per the catalog's `spritetype`. */
export const SPRITE_LAYOUTS: Record<number, { width: number; height: number }> = {
  0: { width: 32, height: 32 },
  1: { width: 32, height: 64 },
  2: { width: 64, height: 32 },
  3: { width: 64, height: 64 },
};

/** One sheet, decoded: RGBA, top row first, transparent where the game draws nothing. */
export interface DecodedSheet {
  pixels: Uint8Array;
}

/**
 * A `sprites-<hash>.bmp.lzma` file: a header (zero padding, 5 fixed bytes, the packed size as a
 * 7-bit varint), the LZMA properties (5 bytes), 8 bytes of size we don't need, then the stream.
 * It unpacks to a 32-bit BMP, bottom row first, blue-green-red-alpha; magenta is transparent.
 */
export function decodeSpriteSheet(file: Uint8Array): DecodedSheet {
  let pos = 0;
  while (pos < file.length && file[pos] === 0) pos++;
  pos += 5;
  while (pos < file.length && (file[pos] & 0x80) !== 0) pos++;
  pos++;
  const propertiesByte = file[pos];
  pos += 5 + 8;

  const bmp = decodeLzma(file, pos, propertiesByte, SHEET_BMP_BYTES);
  const view = new DataView(bmp.buffer, bmp.byteOffset, bmp.byteLength);
  const dataOffset = view.getUint32(10, true);
  const rowBytes = SHEET_SIZE * 4;
  if (bmp.length < dataOffset + SHEET_SIZE * rowBytes) throw new Error('Sprite sheet too short');

  const pixels = new Uint8Array(SHEET_SIZE * SHEET_SIZE * 4);
  for (let row = 0; row < SHEET_SIZE; row++) {
    let from = dataOffset + (SHEET_SIZE - 1 - row) * rowBytes;
    let to = row * rowBytes;
    for (let column = 0; column < SHEET_SIZE; column++, from += 4, to += 4) {
      const blue = bmp[from];
      const green = bmp[from + 1];
      const red = bmp[from + 2];
      const alpha = bmp[from + 3];
      const isMagenta = red === 255 && green === 0 && blue === 255;
      if (alpha === 0 || isMagenta) continue;
      pixels[to] = red;
      pixels[to + 1] = green;
      pixels[to + 2] = blue;
      pixels[to + 3] = alpha;
    }
  }

  return { pixels };
}
