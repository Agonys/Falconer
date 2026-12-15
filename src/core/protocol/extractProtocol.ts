import type { ProtocolTables } from './ProtocolTables';

/** Fetches one file of the site by its path (`''` for the page itself) and returns its text. */
export type FetchText = (path: string) => Promise<string>;

const ENTRY_PATTERN = /src="(main-[A-Z0-9]+\.js)"/;
const CHUNK_PATTERN = /chunk-[A-Z0-9]+\.js/g;
const SOCKET_CHUNK_MARKER = 'binaryType="arraybuffer"';
const INCOMING_TABLE_MARKER = '"creature-appear":';
const OUTGOING_TABLE_MARKER = 'authenticate:';

function escapeName(name: string): string {
  return name.replace(/\$/g, '\\$');
}

/** The flat `{name: code, …}` object literal that holds the marker. */
function readCodeTable(source: string, marker: string): Record<string, number> {
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error(`No table with ${marker}`);

  const start = source.lastIndexOf('{', markerIndex);
  const end = source.indexOf('}', markerIndex);
  const table: Record<string, number> = {};
  for (const match of source
    .slice(start + 1, end)
    .matchAll(/(?:"([^"]+)"|([A-Za-z_$][\w$]*)):(\d+)/g)) {
    table[match[1] ?? match[2]] = Number(match[3]);
  }

  return table;
}

function readMaskKey(source: string): number {
  const keyName = source.match(/\(\w+\^([\w$]+)\)>>>0/)?.[1];
  if (!keyName) throw new Error('No mask key');

  const value = source.match(new RegExp(`\\b${escapeName(keyName)}=(\\d+)`))?.[1];
  if (!value) throw new Error(`No value for mask key ${keyName}`);

  return Number(value);
}

function readClientVersion(source: string): string {
  const versionName = source.match(/clientVersion:([\w$]+)/)?.[1];
  if (!versionName) throw new Error('No clientVersion');

  const call = source.match(new RegExp(`\\b${escapeName(versionName)}=[\\w$]+\\("([^"]+)"\\)`));
  if (!call) throw new Error(`No value for clientVersion ${versionName}`);

  const suffix = source.match(/return`\$\{\w+\}([^`]*)`/)?.[1] ?? '';

  return `${call[1]}${suffix}`;
}

/** Reads the tables out of the chunk that opens the game's socket. Found by shape, never by minified name. */
export function readProtocolTables(source: string): ProtocolTables {
  return {
    clientVersion: readClientVersion(source),
    maskKey: readMaskKey(source),
    incoming: readCodeTable(source, INCOMING_TABLE_MARKER),
    outgoing: readCodeTable(source, OUTGOING_TABLE_MARKER),
  };
}

/**
 * Walks the site's scripts, from the page's `main-*.js` through every chunk it links, to the
 * first one `isWanted` picks.
 */
export async function findSiteChunk(
  fetchText: FetchText,
  isWanted: (source: string) => boolean,
  wanted: string,
): Promise<string> {
  const entryName = (await fetchText('')).match(ENTRY_PATTERN)?.[1];
  if (!entryName) throw new Error('No main-*.js in the game page');

  const queue = [entryName];
  const visited = new Set<string>();
  while (queue.length > 0) {
    const name = queue.shift() as string;
    if (visited.has(name)) continue;

    visited.add(name);
    const source = await fetchText(name);
    if (isWanted(source)) return source;

    for (const linked of source.match(CHUNK_PATTERN) ?? []) {
      if (!visited.has(linked)) queue.push(linked);
    }
  }

  throw new Error(`No chunk with ${wanted} among ${visited.size} files`);
}

/**
 * What the live game's client has built in: its version, mask key and message tables, read
 * fresh from the site (docs/protocol-at-runtime.md). Throws when the site's code changed shape.
 */
export async function extractProtocol(fetchText: FetchText): Promise<ProtocolTables> {
  const source = await findSiteChunk(
    fetchText,
    (text) => text.includes(SOCKET_CHUNK_MARKER),
    SOCKET_CHUNK_MARKER,
  );

  return readProtocolTables(source);
}
