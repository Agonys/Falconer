import { type FetchText, findSiteChunk } from '@core/protocol/extractProtocol';

/** A family's entry in the game's script: `{id:"…",label:"…",tier:1,species:["…"]`. */
const FAMILY_PATTERN = /\{id:"([a-z-]+)",label:"[^"]*",tier:\d+,species:\[([^\]]*)\]/g;
/** In the chunk that lists the families, and in no other. */
const FAMILY_MARKER = 'id:"restless-dead",label:';

/** Each expedition family's monsters, by family id, as bestiary species (`cobraScout`). */
export function parseExpeditionFamilies(source: string): Record<string, string[]> {
  const families: Record<string, string[]> = {};
  for (const [, familyId, list] of source.matchAll(FAMILY_PATTERN)) {
    families[familyId] = [...list.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  }

  return families;
}

/**
 * Read from the site's scripts: no message says which monsters an assignment counts. Throws when
 * the site's code changed shape.
 */
export async function readExpeditionFamilies(
  fetchText: FetchText,
): Promise<Record<string, string[]>> {
  const source = await findSiteChunk(
    fetchText,
    (text) => text.includes(FAMILY_MARKER),
    FAMILY_MARKER,
  );

  return parseExpeditionFamilies(source);
}
