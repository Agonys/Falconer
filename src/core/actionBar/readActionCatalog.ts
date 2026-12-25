import type { ActionCatalog, ActionIdKind, CatalogAction } from '@core/actionBar/ActionBar';
import {
  type ActionTexts,
  describeAction,
  parseActionTexts,
} from '@core/actionBar/readActionTexts';
import { type FetchText, findSiteChunk } from '@core/protocol/extractProtocol';

/** `name=new Set(["a-b",...other])`, found by shape: the names are minified. */
const SET_PATTERN = /([\w$]+)=new Set\(\[([^\]]*)\]\)/g;
/** A list of ids: `=["a-b","c"]`. */
const LIST_PATTERN = /=\[((?:"[a-z-]+",?)+)\]/g;
/** An id as an object's key: quoted when it has a hyphen. */
const KEY = '(?:"([a-z-]+)"|\\b([a-z]+))';
/** `"a-b":"A B"`. */
const NAME_PATTERN = new RegExp(`${KEY}:"([A-Z](?:[^"\\\\]|\\\\.)*)"`, 'g');
/** `"a-b":{vocations:["x"],level:8,magicLevel:0,wheel:"red"}`, all but the level optional. */
const REQUIREMENT_PATTERN = new RegExp(
  `${KEY}:\\{(?:vocations:\\[([^\\]]*)\\],)?level:(\\d+)(?:,magicLevel:(\\d+))?(?:,wheel:"(\\w+)")?\\}`,
  'g',
);
/** `"a-b":{words:"…",kind:"healing",mana:20,cooldownMs:1e3}`, in a chunk of its own. */
const COST_PATTERN = new RegExp(
  `${KEY}:\\{words:"[^"]*",kind:"\\w+",mana:(\\d+),cooldownMs:([\\d.e]+)\\}`,
  'g',
);
/** An object from ids to numbers: `{"a-b":1,"c-d":2}`. */
const ID_NUMBERS_PATTERN = /\{((?:"[a-z-]+":\d+,?)+)\}/g;
/** `"a-potion":{kind:"range",min:63,max:88}`: what a potion gives back. */
const RANGE_PATTERN = /"([a-z-]+-potion)":\{kind:"range",min:(\d+),max:(\d+)\}/g;
/** In the chunk that holds the lists, and quick to look for. */
const LISTS_MARKER = '"mass-healing"';

/**
 * The game's function that says which cooldown groups an action is in, in a chunk of its own:
 * `has(id)||has(id)?["support"]`, the first set being a list of its own in that chunk.
 */
const SUPPORT_PATTERN = /([\w$]+)\.has\([\w$]+\)\|\|[\w$]+\.has\([\w$]+\)\?\["support"\]/;

/** A list's members: its quoted ids, and those of the sets it spreads. */
function readMembers(list: string, sets: Map<string, string[]>): string[] {
  return list.split(',').flatMap((entry) => {
    const item = entry.trim();
    if (item.startsWith('...')) return sets.get(item.slice(3)) ?? [];

    return item.startsWith('"') ? [item.slice(1, -1)] : [];
  });
}

/** The first map of item ids holding `marker`; empty when there is none. */
function readItemIds(source: string, marker: string): Record<string, number> {
  for (const [, pairs] of source.matchAll(ID_NUMBERS_PATTERN)) {
    if (!pairs.includes(`"${marker}":`)) continue;

    return Object.fromEntries(
      [...pairs.matchAll(/"([a-z-]+)":(\d+)/g)].map(([, id, itemId]) => [id, Number(itemId)]),
    );
  }

  return {};
}

function readNames(source: string): Map<string, string> {
  const names = new Map<string, string>();
  for (const [, quoted, bare, name] of source.matchAll(NAME_PATTERN)) {
    const id = quoted ?? bare;
    if (!names.has(id)) names.set(id, name.replace(/\\(.)/g, '$1'));
  }

  return names;
}

type Requirement = Pick<CatalogAction, 'level' | 'magicLevel' | 'vocations' | 'wheel'>;

function readRequirements(source: string): Map<string, Requirement> {
  const requirements = new Map<string, Requirement>();
  for (const match of source.matchAll(REQUIREMENT_PATTERN)) {
    const [, quoted, bare, vocations, level, magicLevel, wheel] = match;
    requirements.set(quoted ?? bare, {
      level: Number(level),
      ...(magicLevel && { magicLevel: Number(magicLevel) }),
      ...(vocations && { vocations: [...vocations.matchAll(/"(\w+)"/g)].map(([, id]) => id) }),
      ...(wheel && { wheel }),
    });
  }

  return requirements;
}

/** The support spells the grouping function lists itself; null in any other chunk. */
export function parseExtraSupportIds(source: string): string[] | null {
  const name = source.match(SUPPORT_PATTERN)?.[1];
  if (!name) return null;

  const escaped = name.replace(/\$/g, '\\$');
  const list = source.match(new RegExp(`(?<![\\w$])${escaped}=new Set\\(\\[([^\\]]*)\\]\\)`))?.[1];

  return list ? readMembers(list, new Map()) : null;
}

type SpellCost = Required<Pick<CatalogAction, 'mana' | 'cooldownMs'>>;

/** Each spell's mana and cooldown in a chunk; empty in one that doesn't list them. */
export function parseSpellCosts(source: string): Map<string, SpellCost> {
  return new Map(
    [...source.matchAll(COST_PATTERN)].map(([, quoted, bare, mana, cooldownMs]) => [
      quoted ?? bare,
      { mana: Number(mana), cooldownMs: Number(cooldownMs) },
    ]),
  );
}

/**
 * A potion's effect line. The same id is listed once with its health (or, a mana potion, its
 * mana), and a spirit potion once more with its mana.
 */
function readPotionEffects(source: string, healthIds: string[]): Map<string, string> {
  const effects = new Map<string, string>();
  for (const [, id, min, max] of source.matchAll(RANGE_PATTERN)) {
    const amount = `${min}–${max}`;
    const earlier = effects.get(id);
    if (earlier) effects.set(id, `${earlier} and restores ${amount} mana`);
    else
      effects.set(
        id,
        healthIds.includes(id) ? `Heals ${amount} health` : `Restores ${amount} mana`,
      );
  }

  return effects;
}

/** `hells-core` → `Hells Core`, for an id the game's names don't have. */
function toName(id: string): string {
  return id
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * The lists out of the chunk that has them. Each is told apart by an action it holds: the
 * smallest set with it, since bigger ones repeat it. null when one is missing.
 */
export function parseActionCatalog(source: string): ActionCatalog | null {
  const sets = new Map<string, string[]>();
  for (const [, name, list] of source.matchAll(SET_PATTERN)) {
    sets.set(name, readMembers(list, sets));
  }
  const arrays = [...source.matchAll(LIST_PATTERN)].map(([, list]) => readMembers(list, sets));
  const smallestOf = (candidates: string[][], ids: string[]) =>
    candidates
      .filter((list) => ids.every((id) => list.includes(id)))
      .sort((a, b) => a.length - b.length)[0];
  const smallestWith = (...ids: string[]) => smallestOf([...sets.values()], ids);

  const lists = {
    spellIds: smallestOf(arrays, ['haste', 'heal-friend', 'energy-wave']),
    attackSpellIds: smallestWith('energy-strike'),
    areaSpellIds: smallestWith('energy-wave'),
    targetAreaSpellIds: smallestWith('divine-grenade'),
    focusSpellIds: smallestWith('blood-rage'),
    nearbySpellIds: smallestWith('magic-shield', 'avatar-of-steel'),
    healFriendSpellIds: smallestWith('heal-friend'),
    massHealSpellIds: smallestWith('mass-healing'),
    healingSpellIds: smallestWith('light-healing'),
    healthPotionIds: smallestWith('supreme-health-potion'),
    healingRuneIds: smallestWith('ultimate-healing-rune'),
    singleRuneIds: smallestWith('sudden-death-rune'),
  };
  const runeIds = smallestOf(arrays, ['sudden-death-rune', 'ultimate-healing-rune']);
  const potionIds = smallestOf(arrays, ['mana-potion', 'supreme-health-potion']);
  if (Object.values(lists).some((list) => !list) || !runeIds || !potionIds) return null;

  const names = readNames(source);
  const requirements = readRequirements(source);
  const effects = readPotionEffects(source, lists.healthPotionIds as string[]);
  const toActions = (ids: string[], kind: ActionIdKind): CatalogAction[] =>
    ids.map((id) => ({
      id,
      kind,
      name: names.get(id) ?? toName(id),
      ...requirements.get(id),
      ...(effects.has(id) && { effect: effects.get(id) }),
    }));

  // The rest of the support group; left out, not required: only the cooldowns need it.
  const buffSpellIds = smallestWith('haste', 'magic-shield');

  return {
    ...(lists as Omit<ActionCatalog, 'itemIds' | 'actions'>),
    ...(buffSpellIds && { supportSpellIds: buffSpellIds }),
    itemIds: {
      ...readItemIds(source, 'sudden-death-rune'),
      ...readItemIds(source, 'mana-potion'),
    },
    actions: [
      ...toActions(lists.spellIds as string[], 'spell'),
      ...toActions(runeIds, 'rune'),
      ...toActions(potionIds, 'potion'),
    ],
  };
}

/**
 * Read from the site's scripts. Throws when the lists aren't there; the spells' mana and
 * cooldown, the descriptions and the support group, in other chunks, are left out when those
 * changed shape.
 */
export async function readActionCatalog(fetchText: FetchText): Promise<ActionCatalog> {
  let catalog: ActionCatalog | null = null;
  let costs = new Map<string, SpellCost>();
  let texts: ActionTexts | null = null;
  let extraSupportIds: string[] | null = null;
  const isComplete = (text: string): boolean => {
    if (!catalog && text.includes(LISTS_MARKER)) catalog = parseActionCatalog(text);
    if (costs.size === 0) costs = parseSpellCosts(text);

    texts ??= parseActionTexts(text);
    extraSupportIds ??= parseExtraSupportIds(text);

    return catalog !== null && costs.size > 0 && texts !== null && extraSupportIds !== null;
  };
  try {
    await findSiteChunk(fetchText, isComplete, 'the action lists');
  } catch (error) {
    if (!catalog) throw error;
  }

  const found = catalog as unknown as ActionCatalog;
  const read = texts as ActionTexts | null;
  const complete = (action: CatalogAction): CatalogAction => {
    const description = read && describeAction(action, found, read);

    return { ...action, ...costs.get(action.id), ...(description && { description }) };
  };

  const extra = extraSupportIds as string[] | null;
  const { supportSpellIds: buffSpellIds, ...rest } = found;

  return {
    ...rest,
    // Half the group would put the rest of it in the healing one.
    ...(buffSpellIds && extra && { supportSpellIds: [...buffSpellIds, ...extra] }),
    actions: found.actions.map(complete),
  };
}
