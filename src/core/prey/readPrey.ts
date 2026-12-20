import type { Prey, PreyBonus, PreyMonster, PreySlot } from '@core/prey/Prey';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

const SLOT_STATES: readonly PreySlot['state'][] = [
  'locked',
  'selection',
  'active',
  'list-selection',
];

function readColors(colors: unknown): PreyMonster['outfitColors'] {
  if (!isRecord(colors)) return null;

  const { head, body, legs, feet } = colors;
  if (!isFiniteNumber(head) || !isFiniteNumber(body)) return null;
  if (!isFiniteNumber(legs) || !isFiniteNumber(feet)) return null;

  return { head, body, legs, feet };
}

function readMonster(monster: unknown): PreyMonster | null {
  if (!isRecord(monster)) return null;

  const { name, outfitId, outfitColors } = monster;
  if (!isString(name) || !isFiniteNumber(outfitId)) return null;

  return { name, outfitId, outfitColors: readColors(outfitColors) };
}

function readBonus(bonus: unknown): PreyBonus | null {
  if (!isRecord(bonus)) return null;

  const { type, stars, percent } = bonus;
  if (!isString(type) || !isFiniteNumber(stars) || !isFiniteNumber(percent)) return null;

  return { type, stars, percent };
}

function readSlot(slot: unknown): PreySlot | null {
  if (!isRecord(slot) || !Array.isArray(slot.candidates)) return null;

  const state = SLOT_STATES.find((known) => known === slot.state);
  if (!state) return null;

  const candidates = slot.candidates.map(readMonster);
  // A missing one would shift the indexes `prey-pick` counts in.
  if (candidates.includes(null)) return null;

  const monster = readMonster(slot.monster);
  if (state === 'active' && (!monster || !isFiniteNumber(slot.remainingMs))) return null;

  return {
    state,
    candidates: candidates as PreyMonster[],
    monster,
    bonus: readBonus(slot.bonus),
    remainingMs: isFiniteNumber(slot.remainingMs) ? slot.remainingMs : 0,
    totalMs: isFiniteNumber(slot.totalMs) ? slot.totalMs : 0,
    option: isString(slot.option) ? slot.option : 'none',
    freeRerollAt: isFiniteNumber(slot.freeRerollAt) ? slot.freeRerollAt : null,
    unlock: slot.unlock === 'premium' || slot.unlock === 'store' ? slot.unlock : null,
  };
}

/** A `prey-state` message's slots and prices; null when any of it isn't as expected. */
export function readPrey(
  message: Record<string, unknown>,
): Omit<Prey, 'countingSince' | 'revision'> | null {
  const { slots, wildcards, wildcardMax, rerollPrice, bonusRerollCost, selectCost } = message;
  if (!Array.isArray(slots)) return null;
  if (!isFiniteNumber(wildcards) || !isFiniteNumber(wildcardMax)) return null;
  if (!isFiniteNumber(rerollPrice) || !isFiniteNumber(bonusRerollCost)) return null;
  if (!isFiniteNumber(selectCost)) return null;

  const read = slots.map(readSlot);
  if (read.includes(null)) return null;

  return {
    slots: read as PreySlot[],
    wildcards,
    wildcardMax,
    rerollPrice,
    bonusRerollCost,
    selectCost,
  };
}
