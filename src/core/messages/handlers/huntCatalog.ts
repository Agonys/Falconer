import { defineHandler } from '@core/messages/defineHandler';
import { toOutfitColors } from '@core/messages/toOutfitColors';
import type { HuntRecord, HuntSummary, MonsterLook } from '@core/session/SessionState';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toMonsters(value: unknown): MonsterLook[] {
  if (!Array.isArray(value)) return [];

  const monsters: MonsterLook[] = [];
  for (const monster of value) {
    if (!isRecord(monster)) continue;

    const { name, outfitId, outfitColors } = monster;
    if (!isString(name) || !isFiniteNumber(outfitId)) continue;
    monsters.push({ name, outfitId, outfitColors: toOutfitColors(outfitColors) });
  }

  return monsters;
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

/**
 * Every hunt the game has, sent by itself after `authenticate`: the names, to name the place a
 * player hunts in, and each hunt's monsters and the player's records there, for minimal mode's Hunt screen.
 */
export const huntCatalog = defineHandler('hunt-catalog', (message, state) => {
  if (!Array.isArray(message.hunts)) return;

  const hunts: HuntSummary[] = [];
  for (const hunt of message.hunts) {
    if (!isRecord(hunt) || !isString(hunt.id) || !isString(hunt.name)) continue;

    const { id, name, monsters, portrait, bests } = hunt;
    hunts.push({
      id,
      name,
      monsters: toMonsters(monsters),
      portraitIndex: isFiniteNumber(portrait) ? portrait : 0,
      bests: toBests(bests),
    });
  }
  state.hunts = hunts;
  state.huntNames = Object.fromEntries(hunts.map(({ id, name }) => [id, name]));
});
