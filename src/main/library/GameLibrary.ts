import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import {
  type Appearance,
  type AppearanceIndex,
  cycleLength,
  type FrameGroup,
  readAppearances,
  spriteIndex,
} from '@core/library/appearances';
import { cropToContent } from '@core/library/cropToContent';
import {
  type CharacterLook,
  drawCharacter,
  drawPortrait,
  type Sprite,
} from '@core/library/drawCharacter';
import { applyOutfitMask, type OutfitColors } from '@core/library/outfitColors';
import {
  type DecodedSheet,
  decodeSpriteSheet,
  SHEET_SIZE,
  SPRITE_LAYOUTS,
} from '@core/library/spriteSheet';
import { Logger } from '@main/logging/Logger';
import { encodeApng, type ImageFrame } from './encodeApng';

/** Where the game page loads its pictures from; the number changes with game updates. */
export const THINGS_URL = 'https://huntera.com.br/things/1332';
export const SPELL_ICONS_URL = 'https://huntera.com.br/assets/spells';
export const IMBUEMENT_ICONS_URL = 'https://huntera.com.br/assets/imbuements';

/** The game's own interface pictures we show. */
export const UI_ICONS_URL = 'https://huntera.com.br/assets/ui';

/** Decoded sheets kept in memory: about 590 KB each. */
const SHEETS_KEPT = 48;
/** Rendered icons kept in memory, past the disk cache. */
const ICONS_KEPT = 600;
/** A frame shown for less is shown for this: the game's own floor is about the same. */
const MIN_FRAME_MS = 50;
/** An outfit facing south: the directions go north, east, south, west. */
const SOUTH = 2;
const MOVING_GROUP = 1;
/**
 * An outfit plays one whole walking cycle in this long, however many frames it has (2 or 8), as
 * in the game's own windows.
 */
const WALK_CYCLE_MS = 540;
/** Bump when a picture is drawn differently, so kept ones are drawn again. */
const RENDER_VERSION = 4;

export type SpriteKind = 'item' | 'outfit' | 'effect' | 'missile';

export type IconRequest =
  | {
      kind: SpriteKind;
      id: number;
      /** Items: the first frame only, for one that the game animates. */
      isStill?: boolean;
      /** Outfits: head, body, legs, feet. */
      colors?: OutfitColors;
    }
  | ({ kind: 'character'; id: number; isPortrait?: boolean } & CharacterLook)
  | { kind: 'spell'; id: string }
  | { kind: 'imbuement'; id: string }
  | { kind: 'ui'; id: string };

export interface Icon {
  bytes: Uint8Array;
  mimeType: string;
}

interface SheetEntry {
  firstId: number;
  lastId: number;
  layout: number;
  file: string;
}

interface Catalog {
  sheets: SheetEntry[];
  appearancesFile: string;
}

type Fetcher = (url: string) => Promise<Response>;

/** A small least-recently-used map. */
class Recent<Value> {
  private readonly entries = new Map<string, Value>();

  constructor(private readonly limit: number) {}

  get(key: string): Value | undefined {
    const value = this.entries.get(key);
    if (value === undefined) return undefined;

    this.entries.delete(key);
    this.entries.set(key, value);

    return value;
  }

  delete(key: string): void {
    this.entries.delete(key);
  }

  set(key: string, value: Value): void {
    this.entries.delete(key);
    this.entries.set(key, value);
    if (this.entries.size > this.limit) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
  }
}

/**
 * The game's pictures, built on this machine from the files the game page itself loads, and
 * kept in `<userData>/library` (docs/library.md). Nothing is fetched until something is shown:
 * one sprite sheet at a time, each file once. The sheets and data files are named by their
 * content, so a kept copy is never stale; a game update brings new names.
 */
export class GameLibrary {
  private catalog: Promise<Catalog> | null = null;
  private appearances: Promise<AppearanceIndex> | null = null;
  private readonly sheets = new Recent<Promise<DecodedSheet>>(SHEETS_KEPT);
  private readonly icons = new Recent<Promise<Icon | null>>(ICONS_KEPT);
  private readonly downloads = new Map<string, Promise<Uint8Array>>();

  constructor(
    private readonly folder: string,
    private readonly fetcher: Fetcher,
  ) {}

  /** A picture, from memory, the disk or built now; null when the game has no such thing. */
  icon(request: IconRequest): Promise<Icon | null> {
    const key = iconKey(request);
    const known = this.icons.get(key);
    if (known) return known;

    const building = this.buildIcon(request, key).catch((error: unknown) => {
      Logger.warn(`library: no picture for ${key}`, error);
      // Not remembered: the next ask tries again (the network may be back).
      this.icons.delete(key);

      return null;
    });
    this.icons.set(key, building);

    return building;
  }

  /**
   * Where a URL the game page loads belongs in the library: its data files and sheets
   * (`things/…`), spell icons (`spells/…`) and imbuements' (`imbuements/…`); else null.
   */
  pathOf(url: string): string | null {
    const file = url.split('?')[0];
    if (file.startsWith(`${THINGS_URL}/`)) {
      const name = file.slice(THINGS_URL.length + 1);
      // The catalog changes with updates; only content-named files are kept from the page.
      return /^[a-z]+-[0-9a-f]{64}\.[a-z.]+$/.test(name) ? `things/${name}` : null;
    }
    if (file.startsWith(`${SPELL_ICONS_URL}/`)) {
      const name = file.slice(SPELL_ICONS_URL.length + 1);
      return /^[a-z0-9-]{1,64}\.gif$/.test(name) ? `spells/${name}` : null;
    }
    if (file.startsWith(`${IMBUEMENT_ICONS_URL}/`)) {
      const name = file.slice(IMBUEMENT_ICONS_URL.length + 1);
      return /^[a-z0-9-]{1,64}\.png$/.test(name) ? `imbuements/${name}` : null;
    }

    return null;
  }

  /** A file the game page downloaded: kept, unless the library has it already. */
  keepFromPage(path: string, bytes: Uint8Array): void {
    if (this.downloads.has(path)) return;

    const file = join(this.folder, path);
    const keeping = readFile(file)
      .then((kept) => new Uint8Array(kept))
      .catch(async () => {
        await writeAtomically(file, bytes);
        Logger.debug(`library: kept ${path} from a game page (${bytes.length} bytes)`);

        return bytes;
      });
    this.downloads.set(path, keeping);
    keeping.catch(() => this.downloads.delete(path));
  }

  /** The game's flavour text for items, by id; most have none and are left out. */
  async itemDescriptions(ids: number[]): Promise<Record<number, string>> {
    const { item } = await this.loadAppearances();
    const descriptions: Record<number, string> = {};
    for (const id of ids) {
      const description = item.get(id)?.description;
      if (description) descriptions[id] = description;
    }

    return descriptions;
  }

  /** The game's names for items, by id; unknown ids are left out. */
  async itemNames(ids: number[]): Promise<Record<number, string>> {
    const { item } = await this.loadAppearances();
    const names: Record<number, string> = {};
    for (const id of ids) {
      const name = item.get(id)?.name;
      if (name) names[id] = name;
    }

    return names;
  }

  private async buildIcon(request: IconRequest, key: string): Promise<Icon | null> {
    if (request.kind === 'spell') {
      const bytes = await this.cached(
        `spells/${request.id}.gif`,
        `${SPELL_ICONS_URL}/${encodeURIComponent(request.id)}.gif`,
      );

      return { bytes, mimeType: 'image/gif' };
    }

    if (request.kind === 'imbuement') {
      const bytes = await this.cached(
        `imbuements/${request.id}.png`,
        `${IMBUEMENT_ICONS_URL}/${request.id}.png`,
      );

      return { bytes, mimeType: 'image/png' };
    }

    if (request.kind === 'ui') {
      const bytes = await this.cached(`ui/${request.id}.png`, `${UI_ICONS_URL}/${request.id}.png`);

      return { bytes, mimeType: 'image/png' };
    }

    const catalog = await this.loadCatalog();
    const file = join(
      this.folder,
      'icons',
      stripExtension(catalog.appearancesFile),
      `v${RENDER_VERSION}`,
      `${key}.png`,
    );
    const kept = await readFile(file).catch(() => null);
    if (kept) return { bytes: kept, mimeType: 'image/png' };

    const png =
      request.kind === 'character'
        ? await this.renderCharacter(request, catalog)
        : await this.render(request, catalog);
    if (!png) return null;

    await writeAtomically(file, png);

    return { bytes: png, mimeType: 'image/png' };
  }

  private async renderCharacter(
    request: Extract<IconRequest, { kind: 'character' }>,
    catalog: Catalog,
  ): Promise<Buffer | null> {
    const { outfit } = await this.loadAppearances();
    const rider = outfit.get(request.id);
    if (!rider) return null;

    const mount = request.mountId === null ? null : (outfit.get(request.mountId) ?? null);
    const loadSprite = (spriteId: number) => this.sprite(catalog, spriteId);
    const picture = request.isPortrait
      ? await drawPortrait(rider, request, loadSprite)
      : await drawCharacter(rider, mount, request, loadSprite);
    if (!picture) return null;

    return encodeApng(picture.frames, picture.width, picture.height);
  }

  /** One sprite at its own size; null when no sheet has it. */
  private async sprite(catalog: Catalog, spriteId: number): Promise<Sprite | null> {
    const entry = findSheet(catalog.sheets, spriteId);
    if (!entry) return null;

    const { width, height } = SPRITE_LAYOUTS[entry.layout] ?? SPRITE_LAYOUTS[0];
    const pixels = await this.spritePixels(catalog, spriteId, width, height);

    return { pixels, width, height };
  }

  private async render(
    request: Extract<IconRequest, { kind: SpriteKind }>,
    catalog: Catalog,
  ): Promise<Buffer | null> {
    const appearance = (await this.loadAppearances())[request.kind].get(request.id);
    if (!appearance) return null;

    const group = pickGroup(appearance, request.kind);
    if (!group) return null;

    const info = group.sprite;
    const isOutfit = request.kind === 'outfit';
    const x = isOutfit ? Math.min(SOUTH, info.patternWidth - 1) : 0;
    const itemPhaseCount = request.isStill ? 1 : Math.max(1, info.phases.length);
    const phaseCount = isOutfit ? cycleLength(info) : itemPhaseCount;
    const firstSprite = info.spriteIds[spriteIndex(info, { x })];
    const firstEntry = findSheet(catalog.sheets, firstSprite);
    if (!firstEntry) return null;
    const { width, height } = SPRITE_LAYOUTS[firstEntry.layout] ?? SPRITE_LAYOUTS[0];

    const frames: ImageFrame[] = [];
    for (let phase = 0; phase < phaseCount; phase++) {
      const pixels = await this.spritePixels(
        catalog,
        info.spriteIds[spriteIndex(info, { phase, x })],
        width,
        height,
      );
      if (isOutfit && info.layers > 1 && request.colors) {
        const mask = await this.spritePixels(
          catalog,
          info.spriteIds[spriteIndex(info, { phase, x, layer: 1 })],
          width,
          height,
        );
        applyOutfitMask(pixels, mask, request.colors);
      }
      const delayMs = isOutfit
        ? WALK_CYCLE_MS / phaseCount
        : Math.max(MIN_FRAME_MS, info.phases[phase]?.durationMin ?? 0);
      frames.push({ pixels, delayMs });
    }

    // An outfit's art sits anywhere in its tile: without its margins they all look alike in size.
    if (!isOutfit) return encodeApng(frames, width, height);

    const cropped = cropToContent(
      frames.map((frame) => frame.pixels),
      width,
      height,
    );

    return encodeApng(
      cropped.frames.map((pixels, index) => ({ pixels, delayMs: frames[index].delayMs })),
      cropped.width,
      cropped.width,
    );
  }

  /** One sprite's pixels, at the given size (a sprite of another size is drawn at the top left). */
  private async spritePixels(
    catalog: Catalog,
    spriteId: number | undefined,
    width: number,
    height: number,
  ): Promise<Uint8Array> {
    const pixels = new Uint8Array(width * height * 4);
    if (spriteId === undefined) return pixels;

    const entry = findSheet(catalog.sheets, spriteId);
    if (!entry) return pixels;

    const sheet = await this.loadSheet(entry);
    const layout = SPRITE_LAYOUTS[entry.layout] ?? SPRITE_LAYOUTS[0];
    const columns = SHEET_SIZE / layout.width;
    const offset = spriteId - entry.firstId;
    const left = (offset % columns) * layout.width;
    const top = Math.floor(offset / columns) * layout.height;
    const copyWidth = Math.min(width, layout.width) * 4;
    for (let row = 0; row < Math.min(height, layout.height); row++) {
      const from = ((top + row) * SHEET_SIZE + left) * 4;
      pixels.set(sheet.pixels.subarray(from, from + copyWidth), row * width * 4);
    }

    return pixels;
  }

  private loadSheet(entry: SheetEntry): Promise<DecodedSheet> {
    const known = this.sheets.get(entry.file);
    if (known) return known;

    const loading = this.cached(`things/${entry.file}`, `${THINGS_URL}/${entry.file}`).then(
      (bytes) => {
        const startedAt = performance.now();
        const sheet = decodeSpriteSheet(bytes);
        Logger.debug(
          `library: sheet ${entry.file.slice(0, 20)}… in ${Math.round(performance.now() - startedAt)} ms`,
        );

        return sheet;
      },
    );
    loading.catch(() => undefined);
    this.sheets.set(entry.file, loading);

    return loading;
  }

  /** The catalog: fresh once per run, the kept copy when the site can't be reached. */
  private loadCatalog(): Promise<Catalog> {
    this.catalog ??= (async () => {
      const file = join(this.folder, 'things', 'catalog-content.json');
      let text: string;
      try {
        const response = await this.fetcher(`${THINGS_URL}/catalog-content.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        text = await response.text();
        await writeAtomically(file, Buffer.from(text));
      } catch (error) {
        Logger.warn('library: catalog not reachable, using the kept copy', error);
        text = await readFile(file, 'utf8');
      }

      return readCatalog(text);
    })();
    this.catalog.catch(() => {
      this.catalog = null;
    });

    return this.catalog;
  }

  private loadAppearances(): Promise<AppearanceIndex> {
    this.appearances ??= (async () => {
      const { appearancesFile } = await this.loadCatalog();
      const bytes = await this.cached(
        `things/${appearancesFile}`,
        `${THINGS_URL}/${appearancesFile}`,
      );
      const startedAt = performance.now();
      const index = readAppearances(bytes);
      Logger.info(
        `library: ${index.item.size} items, ${index.outfit.size} outfits read in ${Math.round(performance.now() - startedAt)} ms`,
      );

      return index;
    })();
    this.appearances.catch(() => {
      this.appearances = null;
    });

    return this.appearances;
  }

  /** A file from the disk, else downloaded once and kept. */
  private cached(path: string, url: string): Promise<Uint8Array> {
    const known = this.downloads.get(path);
    if (known) return known;

    const loading = (async () => {
      const file = join(this.folder, path);
      const kept = await readFile(file).catch(() => null);
      if (kept) return new Uint8Array(kept);

      const response = await this.fetcher(url);
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      const bytes = new Uint8Array(await response.arrayBuffer());
      await writeAtomically(file, bytes);
      Logger.debug(`library: kept ${path} (${bytes.length} bytes)`);

      return bytes;
    })();
    this.downloads.set(path, loading);
    loading.catch(() => this.downloads.delete(path));

    return loading;
  }
}

function readCatalog(text: string): Catalog {
  const entries = JSON.parse(text) as Array<Record<string, unknown>>;
  const sheets: SheetEntry[] = [];
  let appearancesFile: string | null = null;
  for (const entry of entries) {
    if (entry.type === 'appearances' && typeof entry.file === 'string')
      appearancesFile = entry.file;
    if (
      entry.type === 'sprite' &&
      typeof entry.file === 'string' &&
      typeof entry.firstspriteid === 'number' &&
      typeof entry.lastspriteid === 'number'
    ) {
      sheets.push({
        firstId: entry.firstspriteid,
        lastId: entry.lastspriteid,
        layout: typeof entry.spritetype === 'number' ? entry.spritetype : 0,
        file: entry.file,
      });
    }
  }
  if (!appearancesFile) throw new Error('library: the catalog has no appearances file');

  sheets.sort((first, second) => first.firstId - second.firstId);

  return { sheets, appearancesFile };
}

function findSheet(sheets: SheetEntry[], spriteId: number | undefined): SheetEntry | null {
  if (spriteId === undefined) return null;

  let low = 0;
  let high = sheets.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const sheet = sheets[middle];
    if (spriteId < sheet.firstId) high = middle - 1;
    else if (spriteId > sheet.lastId) low = middle + 1;
    else return sheet;
  }

  return null;
}

/**
 * Items: their one group. Outfits: walking, even when standing is animated too, as the game's
 * own windows show monsters.
 */
function pickGroup(appearance: Appearance, kind: SpriteKind): FrameGroup | null {
  const groups = appearance.frameGroups;
  const moving = kind === 'outfit' && groups.find((group) => group.fixedGroup === MOVING_GROUP);

  return moving || (groups[0] ?? null);
}

function iconKey(request: IconRequest): string {
  if (request.kind === 'spell' || request.kind === 'imbuement' || request.kind === 'ui')
    return `${request.kind}-${request.id}`;
  if (request.kind === 'character') {
    const { id, colors, addons, mountId, isMounted, isWalking } = request;
    const look = [colors?.join('.') ?? 'plain', addons, mountId ?? 0].join('-');

    if (request.isPortrait) return `portrait-${id}-${look}`;

    return `character-${id}-${look}-${isMounted ? 'mounted' : 'foot'}-${isWalking ? 'walking' : 'still'}`;
  }

  const colors = request.colors ? `-${request.colors.join('.')}` : '';
  const still = request.isStill ? '-still' : '';

  return `${request.kind}-${request.id}${colors}${still}`;
}

function stripExtension(file: string): string {
  return file.replace(/\.[^.]+$/, '');
}

/** Written beside and renamed: a crash mid-write never leaves half a file to be trusted. */
async function writeAtomically(file: string, bytes: Uint8Array): Promise<void> {
  await mkdir(dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, bytes);
  await rename(temporary, file);
}
