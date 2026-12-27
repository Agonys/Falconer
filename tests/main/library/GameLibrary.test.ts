import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { GameLibrary, SPELL_ICONS_URL, THINGS_URL } from '@main/library/GameLibrary';
import { readIconUrl } from '@main/library/registerLibraryProtocol';
import { itemIconUrl } from '@renderer/library/iconUrls';
import { SHEET_FILE } from '@tests/core/library/fixtures';
import { encodeMessage, field } from '@tests/core/library/protobufWriter';
import { afterEach, describe, expect, it } from 'vitest';

const SHEET = 'sprites-test.bmp.lzma';
const APPEARANCES = 'appearances-test.dat';

/** Item 1: the red sprite (0). Item 2: two phases, red then green (sprites 0 and 1). */
function appearancesFile(): Uint8Array {
  const still = encodeMessage([field(3, encodeMessage([field(5, [0])]))]);
  const animated = encodeMessage([
    field(
      3,
      encodeMessage([
        field(5, [0, 1]),
        field(
          6,
          encodeMessage([
            field(6, encodeMessage([field(1, 100), field(2, 100)])),
            field(6, encodeMessage([field(1, 300), field(2, 300)])),
          ]),
        ),
      ]),
    ),
  ]);

  // Outfit 3: walking, the same two sprites twice over; standing is another, still, picture.
  const walking = encodeMessage([
    field(1, 1),
    field(
      3,
      encodeMessage([
        field(5, [0, 1, 0, 1]),
        field(
          6,
          encodeMessage(
            [1, 2, 3, 4].map(() => field(6, encodeMessage([field(1, 100), field(2, 100)]))),
          ),
        ),
      ]),
    ),
  ]);

  return encodeMessage([
    field(2, encodeMessage([field(1, 3), field(2, still), field(2, walking)])),
    field(
      1,
      encodeMessage([
        field(1, 1),
        field(2, still),
        field(4, new TextEncoder().encode('red thing')),
      ]),
    ),
    field(1, encodeMessage([field(1, 2), field(2, animated)])),
  ]);
}

const FILES: Record<string, Uint8Array | string> = {
  [`${THINGS_URL}/catalog-content.json`]: JSON.stringify([
    { type: 'appearances', file: APPEARANCES },
    { type: 'sprite', file: SHEET, spritetype: 0, firstspriteid: 0, lastspriteid: 143 },
  ]),
  [`${THINGS_URL}/${APPEARANCES}`]: appearancesFile(),
  [`${THINGS_URL}/${SHEET}`]: new Uint8Array(Buffer.from(SHEET_FILE, 'base64')),
  [`${SPELL_ICONS_URL}/front-sweep.gif`]: 'GIF89a…',
};

function site() {
  const asked: string[] = [];
  const fetcher = async (url: string) => {
    asked.push(url);
    const body = FILES[url];

    return body === undefined
      ? new Response(null, { status: 404 })
      : new Response(typeof body === 'string' ? body : Buffer.from(body));
  };

  return { asked, fetcher };
}

/** The first frame's first pixel, and how many frames. */
function readPng(bytes: Uint8Array) {
  const buffer = Buffer.from(bytes);
  let pos = 8;
  const data: Buffer[] = [];
  let frames = 1;
  while (pos < buffer.length) {
    const length = buffer.readUInt32BE(pos);
    const type = buffer.toString('ascii', pos + 4, pos + 8);
    if (type === 'IDAT') data.push(buffer.subarray(pos + 8, pos + 8 + length));
    if (type === 'acTL') frames = buffer.readUInt32BE(pos + 8);
    pos += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(data));

  const delays: number[] = [];
  for (let at = buffer.indexOf('fcTL'); at >= 0; at = buffer.indexOf('fcTL', at + 4))
    delays.push(buffer.readUInt16BE(at + 24));

  return {
    firstPixel: [...raw.subarray(1, 5)],
    frames,
    width: buffer.readUInt32BE(16),
    delays,
  };
}

let folder = '';
afterEach(() => {
  if (folder) rmSync(folder, { recursive: true, force: true });
});

describe('GameLibrary', () => {
  it('draws an outfit walking, one cycle in the game’s pace, without its margins', async () => {
    folder = mkdtempSync(join(tmpdir(), 'falconer-library-'));
    const library = new GameLibrary(folder, site().fetcher);

    const icon = await library.icon({ kind: 'outfit', id: 3 });

    expect(readPng(icon?.bytes ?? new Uint8Array())).toMatchObject({
      frames: 2,
      width: 1,
      delays: [270, 270],
    });
  });

  it('builds an item from its sheet, animated when the game animates it', async () => {
    folder = mkdtempSync(join(tmpdir(), 'falconer-library-'));
    const library = new GameLibrary(folder, site().fetcher);

    const still = await library.icon({ kind: 'item', id: 1 });
    expect(still?.mimeType).toBe('image/png');
    expect(readPng(still?.bytes ?? new Uint8Array())).toMatchObject({
      firstPixel: [255, 0, 0, 255],
      frames: 1,
    });

    const animated = await library.icon({ kind: 'item', id: 2 });
    expect(readPng(animated?.bytes ?? new Uint8Array()).frames).toBe(2);

    // Asked for still: the first frame alone, kept apart from the animated one.
    const stilled = await library.icon({ kind: 'item', id: 2, isStill: true });
    expect(readPng(stilled?.bytes ?? new Uint8Array())).toMatchObject({
      firstPixel: [255, 0, 0, 255],
      frames: 1,
    });
    const again = await library.icon({ kind: 'item', id: 2 });
    expect(readPng(again?.bytes ?? new Uint8Array()).frames).toBe(2);

    expect(await library.icon({ kind: 'item', id: 404 })).toBeNull();
    expect(await library.itemNames([1, 2, 404])).toEqual({ 1: 'red thing' });
  });

  it('fetches each file once, and next time works from the disk alone', async () => {
    folder = mkdtempSync(join(tmpdir(), 'falconer-library-'));
    const first = site();
    const library = new GameLibrary(folder, first.fetcher);
    await Promise.all([
      library.icon({ kind: 'item', id: 1 }),
      library.icon({ kind: 'item', id: 2 }),
    ]);
    await library.icon({ kind: 'spell', id: 'front-sweep' });
    expect(first.asked.filter((url) => url.endsWith(SHEET))).toHaveLength(1);

    const offline = async (): Promise<Response> => {
      throw new Error('offline');
    };
    const later = new GameLibrary(folder, offline);
    expect(
      readPng((await later.icon({ kind: 'item', id: 1 }))?.bytes ?? new Uint8Array()).firstPixel,
    ).toEqual([255, 0, 0, 255]);
    expect((await later.icon({ kind: 'spell', id: 'front-sweep' }))?.mimeType).toBe('image/gif');
  });
});

describe('files from the game pages', () => {
  it('takes only content-named data files, sheets and spell icons', () => {
    const library = new GameLibrary('/nowhere', site().fetcher);
    const hash = 'a'.repeat(64);

    expect(library.pathOf(`${THINGS_URL}/sprites-${hash}.bmp.lzma`)).toBe(
      `things/sprites-${hash}.bmp.lzma`,
    );
    expect(library.pathOf(`${THINGS_URL}/catalog-content.json`)).toBeNull();
    expect(library.pathOf(`${SPELL_ICONS_URL}/front-sweep.gif?v=2`)).toBe('spells/front-sweep.gif');
    expect(library.pathOf('https://huntera.com.br/assets/imbuements/vampirism-1.png')).toBe(
      'imbuements/vampirism-1.png',
    );
    expect(library.pathOf('https://huntera.com.br/assets/ui/logo.png')).toBeNull();
    expect(library.pathOf(`${THINGS_URL}/../secrets-${hash}.dat`)).toBeNull();
  });

  it('keeps what a page downloaded, so the library never fetches it', async () => {
    folder = mkdtempSync(join(tmpdir(), 'falconer-library-'));
    const { asked, fetcher } = site();
    const library = new GameLibrary(folder, fetcher);
    library.keepFromPage(`things/${SHEET}`, new Uint8Array(Buffer.from(SHEET_FILE, 'base64')));

    await library.icon({ kind: 'item', id: 1 });

    expect(asked.some((url) => url.endsWith(SHEET))).toBe(false);
  });
});

describe('readIconUrl', () => {
  it('reads items, outfits with colours, and spells, and nothing else', () => {
    expect(readIconUrl('falconer-icon://item/3428')).toMatchObject({ kind: 'item', id: 3428 });
    expect(readIconUrl(itemIconUrl(3428))).not.toHaveProperty('isStill');
    expect(readIconUrl(itemIconUrl(3428, { isStill: true }))).toMatchObject({ isStill: true });
    expect(readIconUrl('falconer-icon://outfit/130?colors=114.82.114.114')).toEqual({
      kind: 'outfit',
      id: 130,
      colors: [114, 82, 114, 114],
    });
    expect(readIconUrl('falconer-icon://spell/front-sweep')).toEqual({
      kind: 'spell',
      id: 'front-sweep',
    });
    expect(readIconUrl('falconer-icon://spell/..%2Fsecrets')).toBeNull();
    expect(readIconUrl('falconer-icon://ui/prey-wildcard')).toEqual({
      kind: 'ui',
      id: 'prey-wildcard',
    });
    expect(readIconUrl('falconer-icon://ui/..%2Fsecrets')).toBeNull();
    expect(readIconUrl('falconer-icon://imbuement/vampirism-1')).toEqual({
      kind: 'imbuement',
      id: 'vampirism-1',
    });
    expect(readIconUrl('falconer-icon://shop/1')).toBeNull();
    expect(readIconUrl('falconer-icon://item/abc')).toBeNull();
  });
});

describe('readIconUrl of a character', () => {
  it('reads the pose, the addons and the mount', () => {
    const url = 'falconer-icon://character/129?addons=3&colors=1.2.3.4&mount=387&walking=1';

    expect(readIconUrl(url)).toEqual({
      kind: 'character',
      id: 129,
      colors: [1, 2, 3, 4],
      addons: 3,
      mountId: 387,
      isMounted: false,
      isWalking: true,
      isPortrait: false,
    });
  });
});
