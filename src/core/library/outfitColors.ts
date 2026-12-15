/**
 * The game's outfit colours: 133 of them, numbered as in `outfitColors` (head, body, legs,
 * feet). 19 hues by 7 saturation and brightness steps; every 19th is a grey. The same scheme
 * as the open-source clients (OTClient's `Outfit::getColor`).
 */
const HUE_STEPS = 19;
const COLOR_COUNT = HUE_STEPS * 7;

/** Saturation and value for each row of 19 hues. */
const ROWS: ReadonlyArray<readonly [number, number]> = [
  [0.25, 1],
  [0.25, 0.75],
  [0.5, 0.75],
  [0.667, 0.75],
  [1, 1],
  [1, 0.75],
  [1, 0.5],
];

export type Rgb = readonly [number, number, number];

export function outfitColor(color: number): Rgb {
  const index = color >= 0 && color < COLOR_COUNT ? color : 0;
  const row = Math.floor(index / HUE_STEPS);

  if (index % HUE_STEPS === 0) {
    const grey = Math.round((1 - row / 7) * 255);
    return [grey, grey, grey];
  }

  const hue = (index % HUE_STEPS) / 18;
  const [saturation, value] = ROWS[row];
  const low = value * (1 - saturation);
  const sector = hue * 6;
  let red: number;
  let green: number;
  let blue: number;
  if (sector < 1) [red, green, blue] = [value, low + (value - low) * sector, low];
  else if (sector < 2) [red, green, blue] = [value - (value - low) * (sector - 1), value, low];
  else if (sector < 3) [red, green, blue] = [low, value, low + (value - low) * (sector - 2)];
  else if (sector < 4) [red, green, blue] = [low, value - (value - low) * (sector - 3), value];
  else if (sector < 5) [red, green, blue] = [low + (value - low) * (sector - 4), low, value];
  else [red, green, blue] = [value, low, value - (value - low) * (sector - 5)];

  return [Math.round(red * 255), Math.round(green * 255), Math.round(blue * 255)];
}

/** Head, body, legs, feet: the game's colour numbers. */
export type OutfitColors = readonly [number, number, number, number];

/**
 * An outfit's second layer is a mask: yellow marks the head, red the body, green the legs, blue
 * the feet. Those pixels of the first layer are multiplied by the outfit's colours.
 */
export function applyOutfitMask(base: Uint8Array, mask: Uint8Array, colors: OutfitColors): void {
  const tints = colors.map(outfitColor);
  for (let i = 0; i < base.length; i += 4) {
    if (mask[i + 3] === 0) continue;

    const red = mask[i] > 0;
    const green = mask[i + 1] > 0;
    const blue = mask[i + 2] > 0;
    const part = red && green ? 0 : red ? 1 : green ? 2 : blue ? 3 : -1;
    if (part < 0) continue;

    const tint = tints[part];
    base[i] = Math.round((base[i] * tint[0]) / 255);
    base[i + 1] = Math.round((base[i + 1] * tint[1]) / 255);
    base[i + 2] = Math.round((base[i + 2] * tint[2]) / 255);
  }
}
