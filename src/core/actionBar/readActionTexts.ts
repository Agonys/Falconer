import type { ActionCatalog, CatalogAction } from '@core/actionBar/ActionBar';

/** A call of the game's translation function with one English string. */
const TEXT = '[\\w$]+\\("((?:[^"\\\\]|\\\\.)*)"\\)';
/** `id==="a-b"?t("…")`: the description of one action. */
const OWN_PATTERN = new RegExp(`==="([a-z-]+)"\\?${TEXT}`, 'g');
/** `id.startsWith("avatar-of-")?t("…")`. */
const PREFIXED_PATTERN = new RegExp(`startsWith\\("([a-z-]+)"\\)\\?${TEXT}`, 'g');
/** The two area spells' texts: ahead, else around. */
const AREA_PATTERN = new RegExp(`directional===!0\\?${TEXT}:${TEXT}`);
/** `"a-b":m(x.mask,y.effect,!0)`: an area spell that hits ahead. */
const DIRECTIONAL_PATTERN =
  /(?:"([a-z-]+)"|\b([a-z]+)):[\w$]+\([\w$]+\.[\w$]+,[\w$]+\.[\w$]+,!0[,)]/g;

export interface ActionTexts {
  /** By action id, for those that have a text of their own. */
  own: Map<string, string>;
  /** By id prefix (the avatar spells). */
  prefixed: [string, string][];
  directionalIds: string[];
  ahead: string;
  around: string;
  /** By the words a shared text begins with: `Attack spell`. */
  shared: Map<string, string>;
}

/** The beginnings of the texts the game shares between the actions of a kind. */
const SHARED = [
  'Potion',
  'Healing rune',
  'Attack rune',
  'Area rune',
  'Mass heal',
  'Attack spell',
  'Friend heal',
  'Healing spell',
];

/** A string as the script writes it, with its escapes undone. */
function unescapeText(text: string): string {
  return text.replace(/\\u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})|\\(.)/g, (_, long, short, one) =>
    one === undefined ? String.fromCharCode(Number.parseInt(long ?? short, 16)) : one,
  );
}

/** The descriptions out of the chunk that has them; null in any other. */
export function parseActionTexts(source: string): ActionTexts | null {
  const area = source.match(AREA_PATTERN);
  if (!area) return null;

  const shared = new Map<string, string>();
  for (const start of SHARED) {
    // Not one action's own text: those follow `==="id"?`.
    const pattern = new RegExp(`(?<!==="[a-z-]{1,40}"\\?)[\\w$]+\\("(${start}: [^"]*)"\\)`);
    const text = source.match(pattern)?.[1];
    if (text) shared.set(start, unescapeText(text));
  }

  return {
    own: new Map([...source.matchAll(OWN_PATTERN)].map(([, id, text]) => [id, unescapeText(text)])),
    prefixed: [...source.matchAll(PREFIXED_PATTERN)].map(([, prefix, text]) => [
      prefix,
      unescapeText(text),
    ]),
    directionalIds: [...source.matchAll(DIRECTIONAL_PATTERN)].map(
      ([, quoted, bare]) => quoted ?? bare,
    ),
    ahead: unescapeText(area[1]),
    around: unescapeText(area[2]),
    shared,
  };
}

/** Which of the shared texts an action without its own takes, in the game's order. */
function findSharedStart({ id, kind }: CatalogAction, catalog: ActionCatalog): string | null {
  if (kind === 'potion') return 'Potion';
  if (kind === 'rune') {
    if (catalog.healingRuneIds.includes(id)) return 'Healing rune';

    return catalog.singleRuneIds.includes(id) ? 'Attack rune' : 'Area rune';
  }
  if (catalog.massHealSpellIds.includes(id)) return 'Mass heal';
  if (catalog.attackSpellIds.includes(id)) return 'Attack spell';
  if (catalog.healFriendSpellIds.includes(id)) return 'Friend heal';

  return catalog.healingSpellIds.includes(id) ? 'Healing spell' : null;
}

/** What the game's dialog says an action does; undefined when it couldn't be read. */
export function describeAction(
  action: CatalogAction,
  catalog: ActionCatalog,
  texts: ActionTexts,
): string | undefined {
  const own =
    texts.own.get(action.id) ??
    texts.prefixed.find(([prefix]) => action.id.startsWith(prefix))?.[1];
  if (own) return own;
  if (action.kind === 'spell' && catalog.areaSpellIds.includes(action.id)) {
    return texts.directionalIds.includes(action.id) ? texts.ahead : texts.around;
  }

  const start = findSharedStart(action, catalog);

  return start === null ? undefined : texts.shared.get(start);
}
