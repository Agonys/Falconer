import { Logger } from '@main/logging/Logger';
import { protocol } from 'electron';
import type { GameLibrary, IconRequest, SpriteKind } from './GameLibrary';

/**
 * `falconer-icon://item/3428`, `falconer-icon://item/3428?still=1` (its first frame only),
 * `falconer-icon://outfit/130?colors=114.82.114.114`,
 * `falconer-icon://character/129?colors=0.1.2.3&addons=3&mount=387&mounted=1&walking=1`,
 * `falconer-icon://character/129?addons=3&portrait=1` (framed like the game's header portrait),
 * `falconer-icon://spell/front-sweep`, `falconer-icon://imbuement/vampirism-1`,
 * `falconer-icon://ui/prey-wildcard`: the library's
 * pictures for an `<img>`. Registered before the app is ready (`registerLibraryScheme`), served once it is.
 */
export const LIBRARY_SCHEME = 'falconer-icon';

const SPRITE_KINDS: readonly SpriteKind[] = ['item', 'outfit', 'effect', 'missile'];
const ASSET_ID = /^[a-z0-9-]{1,64}$/;

export function registerLibraryScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: LIBRARY_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
  ]);
}

/** The request a URL asks for; null when it isn't one. */
export function readIconUrl(url: string): IconRequest | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const kind = parsed.hostname;
  const id = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (kind === 'spell' || kind === 'imbuement' || kind === 'ui')
    return ASSET_ID.test(id) ? { kind, id } : null;
  const isSprite = SPRITE_KINDS.includes(kind as SpriteKind);
  if ((!isSprite && kind !== 'character') || !/^\d{1,7}$/.test(id)) return null;

  const colors = parsed.searchParams
    .get('colors')
    ?.split('.')
    .map(Number)
    .filter((color) => Number.isInteger(color) && color >= 0 && color < 256);

  const picture = {
    id: Number(id),
    colors:
      colors?.length === 4 ? ([colors[0], colors[1], colors[2], colors[3]] as const) : undefined,
  };
  if (isSprite) {
    const isStill = kind === 'item' && parsed.searchParams.has('still');

    return { kind: kind as SpriteKind, ...picture, ...(isStill && { isStill }) };
  }

  const mount = parsed.searchParams.get('mount') ?? '';

  return {
    kind: 'character',
    ...picture,
    addons: Number(parsed.searchParams.get('addons')) & 3,
    mountId: /^\d{1,7}$/.test(mount) ? Number(mount) : null,
    isMounted: parsed.searchParams.has('mounted'),
    isWalking: parsed.searchParams.has('walking'),
    isPortrait: parsed.searchParams.has('portrait'),
  };
}

export function serveLibrary(library: GameLibrary): void {
  protocol.handle(LIBRARY_SCHEME, async (request) => {
    const iconRequest = readIconUrl(request.url);
    if (!iconRequest) return new Response(null, { status: 400 });

    const icon = await library.icon(iconRequest);
    if (!icon) return new Response(null, { status: 404 });

    return new Response(Buffer.from(icon.bytes), {
      headers: {
        'content-type': icon.mimeType,
        // The same URL is always the same picture within a run.
        'cache-control': 'max-age=86400, immutable',
      },
    });
  });
  Logger.info(`library: serving ${LIBRARY_SCHEME}://`);
}
