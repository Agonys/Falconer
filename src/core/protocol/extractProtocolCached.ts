import { extractProtocol, type FetchText } from './extractProtocol';
import type { ProtocolTables } from './ProtocolTables';

const ENTRY_PATTERN = /src="(main-[A-Z0-9]+\.js)"/;

let cached: { entryName: string; tables: Promise<ProtocolTables> } | null = null;

/**
 * `extractProtocol`, kept for as long as the site's entry script keeps its name. The names carry a
 * hash of the code and the chunk names it links, so a release that changes the protocol changes
 * the entry's name: then the tables are read again. Costs one small request (the page itself)
 * instead of walking the scripts (about a second).
 */
export async function extractProtocolCached(fetchText: FetchText): Promise<ProtocolTables> {
  const entryName = (await fetchText('')).match(ENTRY_PATTERN)?.[1];
  if (!entryName) return extractProtocol(fetchText);
  if (cached?.entryName === entryName) return cached.tables;

  const tables = extractProtocol(fetchText);
  const entry = { entryName, tables };
  cached = entry;
  // A failed read isn't kept: the next connect tries again.
  tables.catch(() => {
    if (cached === entry) cached = null;
  });

  return tables;
}

/** For tests. */
export function forgetCachedProtocol(): void {
  cached = null;
}
