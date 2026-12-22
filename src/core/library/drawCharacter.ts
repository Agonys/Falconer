/**
 * A player's picture: the outfit with its addons, standing still or walking, on foot or on its
 * mount, facing south. The game's outfits have the patterns: x the direction, y the addons (0 the
 * body), z on foot or riding; a second layer is the colour mask.
 */
import { type Appearance, cycleLength, type SpriteInfo, spriteIndex } from './appearances';
import { cropToContent } from './cropToContent';
import { framePortrait, PORTRAIT_SIZE } from './framePortrait';
import { applyOutfitMask, type OutfitColors } from './outfitColors';

const SOUTH = 2;
const STANDING_GROUP = 0;
const MOVING_GROUP = 1;
/** One walking cycle, as the game's own windows play it. */
const WALK_CYCLE_MS = 540;

export interface CharacterLook {
  colors?: OutfitColors;
  /** Bits: 1 the first addon, 2 the second. */
  addons: number;
  mountId: number | null;
  isMounted: boolean;
  isWalking: boolean;
}

export interface Sprite {
  pixels: Uint8Array;
  width: number;
  height: number;
}

export type LoadSprite = (spriteId: number) => Promise<Sprite | null>;

export interface CharacterPicture {
  frames: { pixels: Uint8Array; delayMs: number }[];
  /** Each frame's pixels, across and down. */
  width: number;
  height: number;
}

/** A sprite and how far up and left of the common bottom right corner it goes. */
interface Layer {
  sprite: Sprite;
  shift: { x: number; y: number };
}

interface Pose {
  isMounted: boolean;
  isWalking: boolean;
}

function spriteOf(appearance: Appearance, isWalking: boolean): SpriteInfo | null {
  const wanted = isWalking ? MOVING_GROUP : STANDING_GROUP;
  const group = appearance.frameGroups.find((candidate) => candidate.fixedGroup === wanted);

  return (group ?? appearance.frameGroups[0])?.sprite ?? null;
}

/** The body and each worn addon over it, coloured. */
async function riderLayers(
  info: SpriteInfo,
  look: CharacterLook,
  phase: number,
  isMounted: boolean,
  loadSprite: LoadSprite,
): Promise<Layer[]> {
  const x = Math.min(SOUTH, info.patternWidth - 1);
  const z = isMounted ? Math.min(1, info.patternDepth - 1) : 0;
  const layers: Layer[] = [];
  for (let y = 0; y < info.patternHeight; y++) {
    if (y > 0 && (look.addons & (1 << (y - 1))) === 0) continue;

    const sprite = await loadSprite(info.spriteIds[spriteIndex(info, { phase, x, y, z })]);
    if (!sprite) continue;

    const pixels = sprite.pixels.slice();
    if (info.layers > 1 && look.colors) {
      const maskId = info.spriteIds[spriteIndex(info, { phase, x, y, z, layer: 1 })];
      const mask = await loadSprite(maskId);
      if (mask) applyOutfitMask(pixels, mask.pixels, look.colors);
    }
    layers.push({ sprite: { ...sprite, pixels }, shift: { x: 0, y: 0 } });
  }

  return layers;
}

/** One pose's frames, each as its layers from the bottom up. */
async function poseFrames(
  rider: Appearance,
  mount: Appearance | null,
  look: CharacterLook,
  pose: Pose,
  loadSprite: LoadSprite,
): Promise<Layer[][]> {
  const info = spriteOf(rider, pose.isWalking);
  if (!info) return [];

  const mountInfo = pose.isMounted && mount ? spriteOf(mount, pose.isWalking) : null;
  const phaseCount = pose.isWalking ? cycleLength(info) : 1;
  const frames: Layer[][] = [];
  for (let phase = 0; phase < phaseCount; phase++) {
    const layers = await riderLayers(info, look, phase, mountInfo !== null, loadSprite);
    if (mount && mountInfo) {
      const x = Math.min(SOUTH, mountInfo.patternWidth - 1);
      const mountPhase = phase % cycleLength(mountInfo);
      const id = mountInfo.spriteIds[spriteIndex(mountInfo, { phase: mountPhase, x })];
      const sprite = await loadSprite(id);
      if (sprite) layers.unshift({ sprite, shift: mount.shift });
    }
    frames.push(layers);
  }

  return frames;
}

/** Layers over each other, bottom right corners together. */
function flatten(layers: Layer[], width: number, height: number): Uint8Array {
  const canvas = new Uint8Array(width * height * 4);
  for (const { sprite, shift } of layers) {
    const left = width - sprite.width - shift.x;
    const top = height - sprite.height - shift.y;
    for (let y = 0; y < sprite.height; y++) {
      for (let x = 0; x < sprite.width; x++) {
        const from = (y * sprite.width + x) * 4;
        // The game's sprites are solid or see-through; a see-through pixel leaves what's under.
        if (sprite.pixels[from + 3] === 0) continue;

        const to = ((top + y) * width + left + x) * 4;
        canvas.set(sprite.pixels.subarray(from, from + 4), to);
      }
    }
  }

  return canvas;
}

/**
 * The character as the game's header shows it: standing, on foot, framed around the head
 * (`framePortrait`), whatever pose the look asks for.
 */
export async function drawPortrait(
  rider: Appearance,
  look: CharacterLook,
  loadSprite: LoadSprite,
): Promise<CharacterPicture | null> {
  const pose = { isMounted: false, isWalking: false };
  const [layers = []] = await poseFrames(rider, null, look, pose, loadSprite);
  if (layers.length === 0) return null;

  const width = Math.max(...layers.map((layer) => layer.sprite.width));
  const height = Math.max(...layers.map((layer) => layer.sprite.height));
  const pixels = framePortrait(flatten(layers, width, height), width, height);

  return { frames: [{ pixels, delayMs: 0 }], width: PORTRAIT_SIZE, height: PORTRAIT_SIZE };
}

/**
 * The asked pose, cut to what's visible still and walking, so "Walk" keeps its size and place.
 * On foot and mounted are cut apart: a rider would else stand in the mount's empty room.
 */
export async function drawCharacter(
  rider: Appearance,
  mount: Appearance | null,
  look: CharacterLook,
  loadSprite: LoadSprite,
): Promise<CharacterPicture | null> {
  const isMounted = look.isMounted && mount !== null;
  const frames: Layer[][] = [];
  let first = 0;
  let count = 0;
  for (const isWalking of [false, true]) {
    const drawn = await poseFrames(rider, mount, look, { isMounted, isWalking }, loadSprite);
    if (isWalking === look.isWalking) {
      first = frames.length;
      count = drawn.length;
    }
    frames.push(...drawn);
  }
  if (count === 0) return null;

  const layers = frames.flat();
  const width = Math.max(1, ...layers.map((layer) => layer.sprite.width + layer.shift.x));
  const height = Math.max(1, ...layers.map((layer) => layer.sprite.height + layer.shift.y));
  const cropped = cropToContent(
    frames.map((frame) => flatten(frame, width, height)),
    width,
    height,
    { isSquare: false },
  );

  return {
    frames: cropped.frames
      .slice(first, first + count)
      .map((pixels) => ({ pixels, delayMs: WALK_CYCLE_MS / count })),
    width: cropped.width,
    height: cropped.height,
  };
}
