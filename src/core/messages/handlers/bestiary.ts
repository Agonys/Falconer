import { defineHandler } from '@core/messages/defineHandler';
import { toOutfitColors } from '@core/messages/toOutfitColors';
import { speciesKey } from '@core/session/speciesKey';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/**
 * The player's bestiary counts, sent with each kill that raised them. A count that rose during
 * a hunt is that many kills of the species. The counts are absolute: a message counted twice,
 * or the same character on two connections, adds nothing more.
 */
export const bestiaryProgress = defineHandler('bestiary-progress', (message, state) => {
  const { kills, stages, killsRequired } = message;
  if (!isRecord(kills)) return false;

  if (isFiniteNumber(killsRequired)) state.bestiaryKillsRequired = killsRequired;
  if (isRecord(stages)) {
    const unlocked = Object.entries(stages).filter((entry): entry is [string, number] =>
      isFiniteNumber(entry[1]),
    );
    state.bestiaryStages = { ...state.bestiaryStages, ...Object.fromEntries(unlocked) };
  }

  const { completed, total, bonusPercent, damagePercent, bossLootPercent } = message;
  if (isFiniteNumber(completed) && isFiniteNumber(total)) {
    state.bestiaryProgress = {
      completed,
      total,
      experiencePercent: isFiniteNumber(bonusPercent) ? bonusPercent : 0,
      damagePercent: isFiniteNumber(damagePercent) ? damagePercent : 0,
      bossLootPercent: isFiniteNumber(bossLootPercent) ? bossLootPercent : 0,
    };
  }

  // The first lists every species killed so far: nothing to count yet.
  const previous = state.bestiary;
  state.bestiary = { ...previous };
  const { hunt } = state;
  for (const [species, count] of Object.entries(kills)) {
    if (!isFiniteNumber(count)) continue;

    // A species missing from the first message was never killed.
    const before = previous ? (previous[species] ?? 0) : count;
    state.bestiary[species] = count;
    if (hunt && hunt.endedAt === null && count > before) {
      hunt.killsBySpecies[species] = (hunt.killsBySpecies[species] ?? 0) + count - before;
    }
  }
});

/** How each monster species looks, for its picture next to its kills. */
export const monsterAppear = defineHandler('creature-appear', (message, state) => {
  const { creature } = message;
  if (!isRecord(creature)) return false;
  if (creature.kind !== 'monster') return;

  const { name, outfitId, outfitColors } = creature;
  if (!isString(name) || !isFiniteNumber(outfitId)) return false;

  const species = speciesKey(name);
  if (!species || state.monsterLooks[species]?.outfitId === outfitId) return;

  state.monsterLooks[species] = { name, outfitId, outfitColors: toOutfitColors(outfitColors) };
});
