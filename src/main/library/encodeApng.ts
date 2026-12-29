import { deflateSync } from 'node:zlib';

/** One frame: RGBA, top row first, shown for `delayMs`. */
export interface ImageFrame {
  pixels: Uint8Array;
  delayMs: number;
}

const SIGNATURE = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let byte = 0; byte < 256; byte++) {
    let crc = byte;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    table[byte] = crc >>> 0;
  }

  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);

  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));

  return Buffer.concat([length, typeAndData, crc]);
}

function compress(pixels: Uint8Array, width: number, height: number): Buffer {
  const rowBytes = width * 4;
  const raw = Buffer.alloc((rowBytes + 1) * height);
  for (let row = 0; row < height; row++) {
    // Filter 0: the row as it is.
    raw.set(pixels.subarray(row * rowBytes, (row + 1) * rowBytes), row * (rowBytes + 1) + 1);
  }

  return deflateSync(raw);
}

function frameControl(sequence: number, width: number, height: number, delayMs: number): Buffer {
  const data = Buffer.alloc(26);
  data.writeUInt32BE(sequence, 0);
  data.writeUInt32BE(width, 4);
  data.writeUInt32BE(height, 8);
  // x and y offsets stay 0: every frame is the whole image.
  data.writeUInt16BE(Math.max(1, Math.round(delayMs)), 20);
  data.writeUInt16BE(1000, 22);
  // Dispose: clear to transparent; blend: replace. Each frame is whole.
  data[24] = 1;
  data[25] = 0;

  return chunk('fcTL', data);
}

/**
 * A PNG, animated (APNG) when there's more than one frame: full alpha, looping forever.
 * Chromium shows it in an `<img>` like a GIF, without a GIF's 256 colours and on-off alpha.
 */
export function encodeApng(frames: ImageFrame[], width: number, height: number): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bits per channel
  header[9] = 6; // RGBA

  const parts: Buffer[] = [Buffer.from(SIGNATURE), chunk('IHDR', header)];
  if (frames.length > 1) {
    const animation = Buffer.alloc(8);
    animation.writeUInt32BE(frames.length, 0);
    animation.writeUInt32BE(0, 4); // loop forever
    parts.push(chunk('acTL', animation));
  }

  let sequence = 0;
  frames.forEach((frame, index) => {
    if (frames.length > 1) parts.push(frameControl(sequence++, width, height, frame.delayMs));
    const data = compress(frame.pixels, width, height);
    if (index === 0) {
      parts.push(chunk('IDAT', data));
      return;
    }

    const numbered = Buffer.alloc(4 + data.length);
    numbered.writeUInt32BE(sequence++, 0);
    data.copy(numbered, 4);
    parts.push(chunk('fdAT', numbered));
  });
  parts.push(chunk('IEND', new Uint8Array()));

  return Buffer.concat(parts);
}
