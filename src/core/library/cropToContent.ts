/**
 * Cuts the see-through margins off a picture's frames (RGBA, all the same size): one box over
 * every frame's visible pixels, so an animation doesn't jitter, centred in a square.
 */
export function cropToContent(
  frames: Uint8Array[],
  width: number,
  height: number,
): { frames: Uint8Array[]; size: number } {
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (const pixels of frames) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (pixels[(y * width + x) * 4 + 3] === 0) continue;

        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
  }
  // Nothing visible at all: a single see-through pixel.
  if (right < 0) return { frames: frames.map(() => new Uint8Array(4)), size: 1 };

  const boxWidth = right - left + 1;
  const boxHeight = bottom - top + 1;
  const size = Math.max(boxWidth, boxHeight);
  const offsetX = Math.floor((size - boxWidth) / 2);
  const offsetY = Math.floor((size - boxHeight) / 2);
  const cropped = frames.map((pixels) => {
    const square = new Uint8Array(size * size * 4);
    for (let row = 0; row < boxHeight; row++) {
      const from = ((top + row) * width + left) * 4;
      square.set(
        pixels.subarray(from, from + boxWidth * 4),
        ((offsetY + row) * size + offsetX) * 4,
      );
    }

    return square;
  });

  return { frames: cropped, size };
}
