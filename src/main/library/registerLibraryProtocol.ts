import { Logger } from '@main/logging/Logger';
import { protocol } from 'electron';
import type { GameLibrary, IconRequest, SpriteKind } from './GameLibrary';

/**
 * `falconer-icon://item/3428`, `falconer-icon://outfit/130?colors=114.82.114.114`,
 * `falconer-icon://spell/front-sweep`: the library's pictures for an `<img>`. Registered before
 * the app is ready (`registerLibraryScheme`), served once it is.
 */
export const LIBRARY_SCHEME = 'falconer-icon';

const SPRITE_KINDS: readonly SpriteKind[] = ['item', 'outfit', 'effect', 'missile'];
const SPELL_ID = /^[a-z0-9-]{1,64}$/;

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
  if (kind === 'spell') return SPELL_ID.test(id) ? { kind, id } : null;
  if (!SPRITE_KINDS.includes(kind as SpriteKind) || !/^\d{1,7}$/.test(id)) return null;

  const colors = parsed.searchParams
    .get('colors')
    ?.split('.')
    .map(Number)
    .filter((color) => Number.isInteger(color) && color >= 0 && color < 256);

  return {
    kind: kind as SpriteKind,
    id: Number(id),
    colors: colors?.length === 4 ? [colors[0], colors[1], colors[2], colors[3]] : undefined,
    isMoving: parsed.searchParams.get('moving') === '1',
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
