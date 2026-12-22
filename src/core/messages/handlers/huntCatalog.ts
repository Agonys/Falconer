import { defineHandler } from '@core/messages/defineHandler';
import { toLootRarity } from '@core/messages/toLootRarity';
import { toOutfitColors } from '@core/messages/toOutfitColors';
import type {
  HuntLoot,
  HuntMonster,
  HuntRecord,
  HuntSummary,
  HuntTier,
} from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toElements(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, number] => isFiniteNumber(entry[1])),
  );
}

function toMonster(value: unknown): HuntMonster | null {
  if (!isRecord(value)) return null;

  const { name, outfitId, outfitColors, bestiaryId, elements } = value;
  if (!isString(name) || !isFiniteNumber(outfitId)) return null;

  return {
    name,
    outfitId,
    outfitColors: toOutfitColors(outfitColors),
    bestiaryId: isString(bestiaryId) ? bestiaryId : null,
    elements: toElements(elements),
  };
}

function toLoot(value: unknown): HuntLoot | null {
  if (!isRecord(value)) return null;

  const { itemId, name, rarity } = value;
  const known = toLootRarity(rarity);
  if (!isFiniteNumber(itemId) || !isString(name) || !known) return null;

  return { itemId, name, rarity: known };
}

/** `monsterIndexes` and each loot's `index` point into the message's own lists, unfiltered. */
function toTier(
  value: unknown,
  index: number,
  monsters: Array<HuntMonster | null>,
  loot: Array<HuntLoot | null>,
): HuntTier | null {
  if (!isRecord(value) || !isString(value.name)) return null;

  const { name, monsterCount, monsterIndexes } = value;
  const kept = monsters.filter((monster) => monster !== null);
  const indexes = Array.isArray(monsterIndexes) ? monsterIndexes : [];
  const entries = Array.isArray(value.loot) ? value.loot : [];

  return {
    index,
    name,
    ...(value.disabled === true && { isClosed: true }),
    monsterCount: isFiniteNumber(monsterCount) ? monsterCount : 0,
    monsterIndexes: indexes.flatMap((index) => {
      const monster = monsters[index as number];

      return monster ? [kept.indexOf(monster)] : [];
    }),
    loot: entries.flatMap((entry) => {
      if (!isRecord(entry)) return [];

      const item = loot[entry.index as number];
      const rarity = toLootRarity(entry.rarity);

      return item ? [{ ...item, rarity: rarity ?? item.rarity }] : [];
    }),
  };
}

function toRecord(value: unknown): HuntRecord | null {
  if (!isRecord(value)) return null;

  const { experiencePerHour, balancePerHour } = value;
  if (!isFiniteNumber(experiencePerHour) || !isFiniteNumber(balancePerHour)) return null;

  return { experiencePerHour, balancePerHour };
}

function toBests(value: unknown): HuntSummary['bests'] {
  const bests = isRecord(value) ? value : {};

  return { solo: toRecord(bests.solo), party: toRecord(bests.party) };
}

function toHunt(value: unknown): HuntSummary | null {
  if (!isRecord(value) || !isString(value.id) || !isString(value.name)) return null;

  const { id, name, description, portrait, bests } = value;
  const monsters = Array.isArray(value.monsters) ? value.monsters.map(toMonster) : [];
  const loot = Array.isArray(value.loot) ? value.loot.map(toLoot) : [];
  const tiers = Array.isArray(value.tiers) ? value.tiers : [];

  return {
    id,
    name,
    description: isString(description) ? description : '',
    ...(value.disabled === true && { isClosed: true }),
    monsters: monsters.filter((monster) => monster !== null),
    portraitIndex: isFiniteNumber(portrait) ? portrait : 0,
    loot: loot.filter((item) => item !== null),
    tiers: tiers.flatMap((tier, index) => toTier(tier, index, monsters, loot) ?? []),
    bests: toBests(bests),
  };
}

/**
 * Every hunt the game has, sent by itself after `authenticate`: the names, to name the place a
 * player hunts in, and everything minimal mode's Hunt screen shows of each hunt.
 */
export const huntCatalog = defineHandler('hunt-catalog', (message, state) => {
  if (!Array.isArray(message.hunts)) return;

  const hunts = message.hunts.flatMap((hunt) => toHunt(hunt) ?? []);
  state.hunts = hunts;
  state.huntNames = Object.fromEntries(hunts.map(({ id, name }) => [id, name]));
});
