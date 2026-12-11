export type GameModule = Record<string, unknown>;

/** The game's own script chunks (`/chunk-HASH.js`); their names change with every deploy. */
const CHUNK_URL = /\/chunk-[A-Z0-9]+\.js$/;

/** The chunks the page has loaded so far. See docs/page-tweaks.md, "Finding game code". */
export function getLoadedChunkUrls(): string[] {
  return performance
    .getEntriesByType('resource')
    .map(({ name }) => name)
    .filter((url) => url.startsWith(location.origin) && CHUNK_URL.test(url));
}

/** The chunk's exports; the page already has it, so this loads nothing new. */
export async function importChunk(url: string): Promise<GameModule | null> {
  try {
    return await import(/* @vite-ignore */ url);
  } catch {
    return null;
  }
}
