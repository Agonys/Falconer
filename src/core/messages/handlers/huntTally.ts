import { defineHandler } from '@core/messages/defineHandler';
import { toItemStats } from '@core/messages/toItemStats';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { HuntTally, PendingBatch, SessionState } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

const CITY_SCENARIO = 'main-city';
/** Messages of one server batch are read within this of each other; the next batch is later. */
const SAME_BATCH_MS = 15;
/** What the game says when a potion is drunk. */
const POTION_TEXT = 'Aaaah...';

function add(totals: Record<string, number>, source: string, value: number): void {
  if (value > 0) totals[source] = (totals[source] ?? 0) + value;
}

/**
 * The auto-attack a batch's hits are: a projectile's, else melee, under the weapon held when
 * they landed. A bow's or crossbow's shots are their ammo's, whichever weapon shot them.
 */
function attackSource({ projectile, weapon }: PendingBatch): string {
  const attack = projectile ? `attack:${projectile}` : 'melee';
  if (!weapon || (projectile && weapon.usesAmmo)) return attack;

  return `${attack}@${weapon.itemId}`;
}

/**
 * A batch is over. Without a cast of the player's (or with a potion), its hits are the
 * auto-attack's (`attackSource`); its health back to the player is a potion's or
 * `other`. With a spell or rune, all of it goes to that cast's tally, sorted out later.
 */
function settle(hunt: HuntTally): void {
  const { batch } = hunt;
  if (!batch) return;

  hunt.batch = null;
  const { cast, hits, restores, casterIds, selfId } = batch;
  const attack = attackSource(batch);
  const hitTotal = hits.reduce((sum, value) => sum + value, 0);
  const healingSelf = restores
    .filter(({ id }) => id === selfId)
    .reduce((sum, { value }) => sum + value, 0);

  if (!cast || cast.startsWith('potion:')) {
    add(hunt.damageBySource, attack, hitTotal);
    add(hunt.healingBySource, cast ?? 'other', healingSelf);
    return;
  }

  const healingOthers = restores
    .filter(({ id }) => id !== selfId && !casterIds.includes(id))
    .reduce((sum, { value }) => sum + value, 0);
  hunt.casts[cast] ??= {
    count: 0,
    withHits: 0,
    withHealing: 0,
    hits: {},
    healingSelf: 0,
    healingOthers: 0,
  };
  const tally = hunt.casts[cast];
  tally.count += 1;
  if (hitTotal > 0) tally.withHits += 1;
  if (healingSelf + healingOthers > 0) tally.withHealing += 1;
  add(tally.hits, attack, hitTotal);
  tally.healingSelf += healingSelf;
  tally.healingOthers += healingOthers;
}

/** The batch this message belongs to: the current one, or a new one once it's over. */
function batchFor(state: SessionState): PendingBatch | null {
  const { hunt, playerId } = state;
  if (!hunt || hunt.endedAt !== null || playerId === null) return null;

  const now = Date.now();
  if (hunt.batch && now - hunt.batch.at > SAME_BATCH_MS) settle(hunt);
  hunt.batch ??= {
    at: now,
    selfId: playerId,
    cast: null,
    projectile: null,
    hits: [],
    weapon: null,
    restores: [],
    casterIds: [],
  };

  return hunt.batch;
}

/**
 * A hunt the server says is running, by its start and how long it has run. A new start is a new
 * hunt: the counts begin again. The same one again goes on, also after it had ended.
 */
function followHunt(state: SessionState, message: GameMessage): false | undefined {
  const { startedAt, durationMs } = message;
  if (!isFiniteNumber(startedAt) || !isFiniteNumber(durationMs)) return false;

  const now = Date.now();
  if (state.hunt?.serverStartedAt === startedAt) {
    state.hunt.endedAt = null;
    return;
  }

  state.hunt = {
    serverStartedAt: startedAt,
    // The server's clock may differ from ours: how long it ran is what both agree on.
    startedAt: now - Math.max(0, durationMs),
    countingSince: now,
    endedAt: null,
    experienceByPlayer: {},
    damage: 0,
    damageBySource: {},
    healingBySource: {},
    weaponNames: {},
    casts: {},
    lootByItem: {},
    suppliesByItem: {},
    killsBySpecies: {},
    batch: null,
  };
}

/** A free account's hunt clock: sent on entering a hunt, and on coming back into one. */
export const huntAnalyzerSession = defineHandler('hunt-analyzer-session', (message, state) =>
  followHunt(state, message),
);

/**
 * A premium account's analyzer, sent every second or two instead of the session. Only its clock
 * is read: the counting stays our own. One that comes after the return to the city is the hunt
 * just left.
 */
export const huntAnalyzerUpdate = defineHandler('hunt-analyzer-update', (message, state) => {
  if (state.scenarioId === CITY_SCENARIO) return;

  return followHunt(state, message);
});

/** Back in the city: the hunt's clock stops, its counts stay until the next one. */
export const huntEnd = defineHandler('instance-enter', (message, state) => {
  const { hunt } = state;
  if (!hunt || hunt.endedAt !== null || message.scenarioId !== CITY_SCENARIO) return;

  settle(hunt);
  hunt.endedAt = Date.now();
});

/** Every player near us: the "+1885" over their heads, party members included. */
export const experienceGain = defineHandler('experience-gain', (message, state) => {
  const { hunt } = state;
  const { playerId, value } = message;
  if (!isFiniteNumber(playerId) || !isFiniteNumber(value)) return false;
  if (!hunt || hunt.endedAt !== null) return;

  hunt.experienceByPlayer[playerId] = (hunt.experienceByPlayer[playerId] ?? 0) + value;
});

/** A hit that landed; only the player's own count. */
export const creatureHit = defineHandler('creature-hit', (message, state) => {
  const { attackerId, value } = message;
  if (attackerId !== state.playerId) return;
  if (!isFiniteNumber(value)) return false;
  if (value <= 0) return;

  const batch = batchFor(state);
  if (!batch || !state.hunt) return;

  state.hunt.damage += value;
  batch.hits.push(value);
  batch.weapon = state.weapon;
  if (state.weapon) state.hunt.weaponNames[state.weapon.itemId] = state.weapon.name;
});

/** Health given back to anyone: the player's heals on the party count too. */
export const creatureRestore = defineHandler('creature-restore', (message, state) => {
  const { id, vital, value } = message;
  if (vital !== 'health') return;
  if (!isFiniteNumber(id) || !isFiniteNumber(value)) return false;
  if (value <= 0) return;

  batchFor(state)?.restores.push({ id, value });
});

/** A spell's words, a rune's name or a potion's "Aaaah...": what the player used. */
export const creatureSay = defineHandler('creature-say', (message, state) => {
  const { id, kind, spellId, itemId, text } = message;
  if (kind !== 'spell') return;
  if (!isFiniteNumber(id)) return false;

  const batch = batchFor(state);
  if (!batch) return;
  if (id !== batch.selfId) {
    batch.casterIds.push(id);
    return;
  }

  if (isFiniteNumber(itemId) && state.hunt) {
    state.hunt.suppliesByItem[itemId] = (state.hunt.suppliesByItem[itemId] ?? 0) + 1;
  }
  if (isString(spellId)) batch.cast = `spell:${spellId}`;
  else if (isFiniteNumber(itemId))
    batch.cast = text === POTION_TEXT ? `potion:${itemId}` : `rune:${itemId}`;
});

/** The player's arrow, bolt or wand shot: an auto-attack, unless a cast came with it. */
export const projectileMove = defineHandler('projectile-move', (message, state) => {
  const { attackerId, kind } = message;
  if (attackerId !== state.playerId) return;
  if (!isString(kind)) return false;

  const batch = batchFor(state);
  if (batch) batch.projectile = kind;
});

/** The item's rarity in the hunt the player is in: the same item differs between hunts. */
function rarityHere({ hunts, scenarioId }: SessionState, itemId: number) {
  const hunt = hunts?.find(({ id }) => id === scenarioId);

  return hunt?.loot.find((item) => item.itemId === itemId)?.rarity ?? null;
}

/** An item the player got from a kill, a stack at a time (`count`). */
export const lootDrop = defineHandler('loot-drop', (message, state) => {
  if (!isRecord(message.item)) return false;

  const { uid, itemId, count } = message.item;
  if (!isFiniteNumber(itemId) || !isFiniteNumber(count)) return false;
  if (count <= 0) return;

  const hunt = state.hunt?.endedAt === null ? state.hunt : null;
  if (hunt) hunt.lootByItem[itemId] = (hunt.lootByItem[itemId] ?? 0) + count;

  const stats = toItemStats(message.item);
  if (!stats) return;

  state.lastDrop = {
    uid: isFiniteNumber(uid) ? uid : null,
    itemId,
    count,
    rarity: rarityHere(state, itemId),
    stats,
    at: Date.now(),
    huntStartedAt: hunt?.serverStartedAt ?? null,
  };
});
