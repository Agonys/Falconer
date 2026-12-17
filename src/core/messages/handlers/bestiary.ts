import { defineHandler } from '@core/messages/defineHandler';
import type { OutfitColors } from '@core/session/SessionState';
import { speciesKey } from '@core/session/speciesKey';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

function toOutfitColors(value: unknown): OutfitColors | null {
  if (!isRecord(value)) return null;

  const { head, body, legs, feet } = value;
  if (
    !isFiniteNumber(head) ||
    !isFiniteNumber(body) ||
    !isFiniteNumber(legs) ||
    !isFiniteNumber(feet)
  )
    return null;

  return { head, body, legs, feet };
}

/**
 * The player's bestiary counts, sent with each kill that raised them. A count that rose during
 * a hunt is that many kills of the species. The counts are absolute: a message counted twice,
 * or the same character on two connections, adds nothing more.
 */
export const bestiaryProgress = defineHandler('bestiary-progress', (message, state) => {
  const { kills } = message;
  if (!isRecord(kills)) return;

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
  if (!isRecord(creature) || creature.kind !== 'monster') return;

  const { name, outfitId, outfitColors } = creature;
  if (!isString(name) || !isFiniteNumber(outfitId)) return;

  const species = speciesKey(name);
  if (!species || state.monsterLooks[species]?.outfitId === outfitId) return;

  state.monsterLooks[species] = { name, outfitId, outfitColors: toOutfitColors(outfitColors) };
});
