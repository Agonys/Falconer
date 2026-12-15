import { type FetchText, findSiteChunk } from '@core/protocol/extractProtocol';

/** Fetches one binary file of the site by its path. */
export type FetchBytes = (path: string) => Promise<Uint8Array>;

/**
 * The game's minimap colour for stairs, ladders, holes and ramps: the yellow of Tibia's
 * automap, set on each such appearance in the game's own appearances file.
 */
export const FLOOR_CHANGE_AUTOMAP_COLOR = 210;
/** `var S="/things/1332"`: where the client's appearances and sprites are. */
const THINGS_PATH_PATTERN = /"\/(things\/\d+)"/;

/** Protobuf field numbers of the game's appearances file (Tibia's `appearances.proto`). */
const APPEARANCES_OBJECT = 1;
const APPEARANCE_ID = 1;
const APPEARANCE_FLAGS = 3;
const FLAGS_AUTOMAP = 30;
const AUTOMAP_COLOR = 1;

const WIRE_VARINT = 0;
const WIRE_64BIT = 1;
const WIRE_LENGTH = 2;
const WIRE_32BIT = 5;

interface Field {
  number: number;
  /** A varint's value. */
  value: number;
  /** A length-delimited field's bytes, as [start, end). */
  start: number;
  end: number;
  isBytes: boolean;
}

/** The fields of one protobuf message in `bytes[start, end)`. */
function* readFields(bytes: Uint8Array, start: number, end: number): Generator<Field> {
  let offset = start;
  const readVarint = (): number => {
    let value = 0;
    let factor = 1;
    for (;;) {
      if (offset >= end) throw new Error('Varint past the end');
      const byte = bytes[offset];
      offset += 1;
      value += (byte & 0x7f) * factor;
      if ((byte & 0x80) === 0) return value;
      factor *= 128;
    }
  };

  while (offset < end) {
    const key = readVarint();
    const number = Math.floor(key / 8);
    const wire = key % 8;
    if (wire === WIRE_VARINT) {
      yield { number, value: readVarint(), start: 0, end: 0, isBytes: false };
    } else if (wire === WIRE_LENGTH) {
      const length = readVarint();
      const fieldStart = offset;
      offset += length;
      if (offset > end) throw new Error('Field past the end');
      yield { number, value: 0, start: fieldStart, end: offset, isBytes: true };
    } else if (wire === WIRE_64BIT) {
      offset += 8;
    } else if (wire === WIRE_32BIT) {
      offset += 4;
    } else {
      throw new Error(`Unknown wire type ${wire}`);
    }
  }
}

/** The appearances whose minimap colour is `color`, from the game's appearances file. */
export function readAutomapAppearances(bytes: Uint8Array, color: number): Set<number> {
  const ids = new Set<number>();
  for (const object of readFields(bytes, 0, bytes.length)) {
    if (object.number !== APPEARANCES_OBJECT || !object.isBytes) continue;

    let id: number | null = null;
    let automapColor: number | null = null;
    for (const field of readFields(bytes, object.start, object.end)) {
      if (field.number === APPEARANCE_ID && !field.isBytes) id = field.value;
      if (field.number !== APPEARANCE_FLAGS || !field.isBytes) continue;

      for (const flag of readFields(bytes, field.start, field.end)) {
        if (flag.number !== FLAGS_AUTOMAP || !flag.isBytes) continue;
        for (const automap of readFields(bytes, flag.start, flag.end)) {
          if (automap.number === AUTOMAP_COLOR && !automap.isBytes) automapColor = automap.value;
        }
      }
    }
    if (id !== null && automapColor === color) ids.add(id);
  }

  return ids;
}

/**
 * Which appearances change floors (stairs, ladders, holes), read from the live site as the
 * game's client reads them: its things path, its catalog, then its appearances file. Read at
 * runtime, never kept in the repo (docs/protocol-at-runtime.md).
 */
export async function readFloorChanges(
  fetchText: FetchText,
  fetchBytes: FetchBytes,
): Promise<Set<number>> {
  const chunk = await findSiteChunk(
    fetchText,
    (source) => THINGS_PATH_PATTERN.test(source),
    'the things path',
  );
  const thingsPath = chunk.match(THINGS_PATH_PATTERN)?.[1] as string;
  const catalog: unknown = JSON.parse(await fetchText(`${thingsPath}/catalog-content.json`));
  const entry = Array.isArray(catalog)
    ? (catalog as Array<{ type?: unknown; file?: unknown }>).find(
        ({ type }) => type === 'appearances',
      )
    : undefined;
  if (typeof entry?.file !== 'string') throw new Error('No appearances in the things catalog');

  const bytes = await fetchBytes(`${thingsPath}/${entry.file}`);

  return readAutomapAppearances(bytes, FLOOR_CHANGE_AUTOMAP_COLOR);
}
