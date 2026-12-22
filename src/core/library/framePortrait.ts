/**
 * A character's standing tile framed as the game frames its header portrait: a square around the
 * head, scaled in whole pixels. Measured from the game's own drawing, so our pictures line up
 * with the portrait a game page gives us.
 */

/** The game's header canvas, across and down. */
export const PORTRAIT_SIZE = 88;
/** The game's map tile: the character's height is counted in these. */
const TILE_SIZE = 32;
/** The square shown, per tile of the character's height. */
const CROP_PER_TILE = 0.6875;
/** Where the head is in the square: across, and down to its top. */
const HEAD_X_AT = 0.55;
const HEAD_Y_AT = 0.09;
/** The head begins at the first row at least this full, against the fullest one. */
const HEAD_ROW_SHARE = 0.25;
const HEAD_ROW_MIN_PIXELS = 3;
/** The rows under the head's top that say where it is across, against the character's height. */
const HEAD_HEIGHT_SHARE = 0.25;

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

type IsVisible = (x: number, y: number) => boolean;

/** RGBA in, `PORTRAIT_SIZE` square RGBA out; see-through when there is nothing to show. */
export function framePortrait(pixels: Uint8Array, width: number, height: number): Uint8Array {
  const portrait = new Uint8Array(PORTRAIT_SIZE * PORTRAIT_SIZE * 4);
  const isVisible: IsVisible = (x, y) => pixels[(y * width + x) * 4 + 3] > 0;
  const box = visibleBox(isVisible, width, height);
  if (!box) return portrait;

  const boxHeight = box.bottom - box.top + 1;
  const tiles = Math.max(1, Math.round(boxHeight / TILE_SIZE));
  const size = Math.min(width, height, Math.round(tiles * TILE_SIZE * CROP_PER_TILE));
  const head = findHead(isVisible, box, width);
  const left = clamp(Math.round(head.x - size * HEAD_X_AT), 0, width - size);
  const top = clamp(head.top - Math.round(size * HEAD_Y_AT), 0, height - size);

  const scale = Math.max(1, Math.floor(PORTRAIT_SIZE / size));
  const drawn = size * scale;
  const margin = Math.floor((PORTRAIT_SIZE - drawn) / 2);
  for (let y = 0; y < drawn; y++) {
    for (let x = 0; x < drawn; x++) {
      const from = ((top + Math.floor(y / scale)) * width + left + Math.floor(x / scale)) * 4;
      const to = ((margin + y) * PORTRAIT_SIZE + margin + x) * 4;
      portrait.set(pixels.subarray(from, from + 4), to);
    }
  }

  return portrait;
}

function visibleBox(isVisible: IsVisible, width: number, height: number): Box | null {
  const box = { left: width, top: height, right: -1, bottom: -1 };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isVisible(x, y)) continue;

      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  }

  return box.right < 0 ? null : box;
}

/** The head's top row, and the middle of what's visible in the rows from there down. */
function findHead(isVisible: IsVisible, box: Box, width: number): { x: number; top: number } {
  const columns = Array.from({ length: width }, (_, x) => x);
  const rows: number[] = [];
  for (let y = box.top; y <= box.bottom; y++) {
    rows.push(columns.filter((x) => isVisible(x, y)).length);
  }
  const fullest = Math.max(...rows);
  const wanted = Math.max(HEAD_ROW_MIN_PIXELS, Math.round(fullest * HEAD_ROW_SHARE));
  const top =
    box.top +
    Math.max(
      0,
      rows.findIndex((count) => count >= wanted),
    );

  const headHeight = Math.max(1, Math.round((box.bottom - box.top + 1) * HEAD_HEIGHT_SHARE));
  let sum = 0;
  let count = 0;
  for (let y = top; y <= Math.min(box.bottom, top + headHeight - 1); y++) {
    for (const x of columns) {
      if (!isVisible(x, y)) continue;

      sum += x + 0.5;
      count++;
    }
  }
  const middle = (box.left + box.right + 1) / 2;

  return { x: count > 0 ? sum / count : middle, top };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
