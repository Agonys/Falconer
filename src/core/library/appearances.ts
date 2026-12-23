import { ProtoReader } from './protobuf';

/**
 * The game's `appearances-<hash>.dat`: every item, outfit, effect and missile, and which
 * sprites draw it. Read per the public `appearances.proto` of the Tibia 12+ asset format, only
 * the fields an icon needs.
 */

export type AppearanceKind = 'item' | 'outfit' | 'effect' | 'missile';

/** One animation phase, in ms: the game picks between the two. */
export interface SpritePhase {
  durationMin: number;
  durationMax: number;
}

export interface SpriteInfo {
  patternWidth: number;
  patternHeight: number;
  patternDepth: number;
  layers: number;
  spriteIds: number[];
  /** Empty: not animated. */
  phases: SpritePhase[];
}

/** For an outfit: 0 standing, 1 moving. Items have one group. */
export interface FrameGroup {
  fixedGroup: number;
  sprite: SpriteInfo;
}

export interface Appearance {
  id: number;
  name: string | null;
  /** The game's flavour text for an item; most have none. */
  description: string | null;
  frameGroups: FrameGroup[];
  /** How far up and left the game draws it (`flags.shift`), in pixels. */
  shift: { x: number; y: number };
}

export type AppearanceIndex = Record<AppearanceKind, Map<number, Appearance>>;

const KIND_BY_FIELD: Record<number, AppearanceKind> = {
  1: 'item',
  2: 'outfit',
  3: 'effect',
  4: 'missile',
};

function readPhase(reader: ProtoReader): SpritePhase {
  const phase = { durationMin: 0, durationMax: 0 };
  while (!reader.done) {
    const { field, wireType } = reader.tag();
    if (field === 1 && wireType === 0) phase.durationMin = reader.varint();
    else if (field === 2 && wireType === 0) phase.durationMax = reader.varint();
    else reader.skip(wireType);
  }

  return phase;
}

function readAnimation(reader: ProtoReader): SpritePhase[] {
  const phases: SpritePhase[] = [];
  while (!reader.done) {
    const { field, wireType } = reader.tag();
    if (field === 6 && wireType === 2) phases.push(readPhase(reader.sub()));
    else reader.skip(wireType);
  }

  return phases;
}

function readSpriteInfo(reader: ProtoReader): SpriteInfo {
  const info: SpriteInfo = {
    patternWidth: 1,
    patternHeight: 1,
    patternDepth: 1,
    layers: 1,
    spriteIds: [],
    phases: [],
  };
  while (!reader.done) {
    const { field, wireType } = reader.tag();
    if (field === 1 && wireType === 0) info.patternWidth = reader.varint();
    else if (field === 2 && wireType === 0) info.patternHeight = reader.varint();
    else if (field === 3 && wireType === 0) info.patternDepth = reader.varint();
    else if (field === 4 && wireType === 0) info.layers = reader.varint();
    else if (field === 5) reader.varints(wireType, info.spriteIds);
    else if (field === 6 && wireType === 2) info.phases = readAnimation(reader.sub());
    else reader.skip(wireType);
  }

  return info;
}

function readFrameGroup(reader: ProtoReader): FrameGroup | null {
  let fixedGroup = 0;
  let sprite: SpriteInfo | null = null;
  while (!reader.done) {
    const { field, wireType } = reader.tag();
    if (field === 1 && wireType === 0) fixedGroup = reader.varint();
    else if (field === 3 && wireType === 2) sprite = readSpriteInfo(reader.sub());
    else reader.skip(wireType);
  }

  return sprite && { fixedGroup, sprite };
}

/** Of the flags, only the shift (field 26): x is its field 1, y its field 2. */
function readShift(reader: ProtoReader, shift: { x: number; y: number }): void {
  while (!reader.done) {
    const { field, wireType } = reader.tag();
    if (field !== 26 || wireType !== 2) {
      reader.skip(wireType);
      continue;
    }
    const sub = reader.sub();
    while (!sub.done) {
      const tag = sub.tag();
      if (tag.field === 1 && tag.wireType === 0) shift.x = sub.varint();
      else if (tag.field === 2 && tag.wireType === 0) shift.y = sub.varint();
      else sub.skip(tag.wireType);
    }
  }
}

function readAppearance(reader: ProtoReader): Appearance {
  const appearance: Appearance = {
    id: 0,
    name: null,
    description: null,
    frameGroups: [],
    shift: { x: 0, y: 0 },
  };
  while (!reader.done) {
    const { field, wireType } = reader.tag();
    if (field === 1 && wireType === 0) appearance.id = reader.varint();
    else if (field === 2 && wireType === 2) {
      const group = readFrameGroup(reader.sub());
      if (group) appearance.frameGroups.push(group);
    } else if (field === 3 && wireType === 2) readShift(reader.sub(), appearance.shift);
    else if (field === 4 && wireType === 2) appearance.name = reader.string() || null;
    else if (field === 5 && wireType === 2) appearance.description = reader.string() || null;
    else reader.skip(wireType);
  }

  return appearance;
}

export function readAppearances(bytes: Uint8Array): AppearanceIndex {
  const index: AppearanceIndex = {
    item: new Map(),
    outfit: new Map(),
    effect: new Map(),
    missile: new Map(),
  };
  const reader = new ProtoReader(bytes);
  while (!reader.done) {
    const { field, wireType } = reader.tag();
    const kind = KIND_BY_FIELD[field];
    if (kind && wireType === 2) {
      const appearance = readAppearance(reader.sub());
      index[kind].set(appearance.id, appearance);
    } else reader.skip(wireType);
  }

  return index;
}

/**
 * Where a sprite sits in `spriteIds`: by phase, then the patterns (z, y, x), then the layer,
 * as the format lays them out.
 */
export function spriteIndex(
  info: SpriteInfo,
  { phase = 0, x = 0, y = 0, z = 0, layer = 0 },
): number {
  return (
    ((((phase % Math.max(1, info.phases.length || 1)) * info.patternDepth + z) *
      info.patternHeight +
      y) *
      info.patternWidth +
      x) *
      info.layers +
    layer
  );
}

/**
 * How many phases an animation really has: the list can hold the same cycle several times over,
 * and the game plays only one of them.
 */
export function cycleLength(info: SpriteInfo): number {
  const phases = Math.max(1, info.phases.length);
  const perPhase = info.patternDepth * info.patternHeight * info.patternWidth * info.layers;
  for (let length = 1; length < phases; length++) {
    if (phases % length !== 0) continue;

    const repeats = info.spriteIds
      .slice(length * perPhase, phases * perPhase)
      .every((spriteId, index) => spriteId === info.spriteIds[index]);
    if (repeats) return length;
  }

  return phases;
}
