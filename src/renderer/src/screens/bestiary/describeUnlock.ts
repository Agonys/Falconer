import type { PendingUnlock } from '@renderer/stores/bestiaryPages.svelte';
import { bestiaryUnlockCost } from '@shared/bestiary/bestiaryUnlockCost';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { BestiaryMonster } from './listBestiaryMonsters';

export interface StageUnlock {
  cost: number;
  /** A click waits for the game's answer: no other goes out. */
  isPending: boolean;
  /** Why the button is off, beyond waiting; null when the gold pays. */
  blocker: string | null;
  /** What became of the last click on this monster, when it failed. */
  error: string | null;
}

/** The "Unlock" button of a monster's complete stage; null while it has none. */
export function describeUnlock(
  monster: BestiaryMonster,
  sheet: CharacterSheet | null,
  pending: PendingUnlock | null,
): StageUnlock | null {
  const { entry, stats } = monster;
  if (!entry.isReady) return null;

  const cost = bestiaryUnlockCost(stats.killsRequired, stats.experience, entry.tier);
  const answer = sheet?.bestiary?.unlockAnswer ?? null;
  const isAnswered = pending !== null && (answer?.count ?? 0) > pending.answersBefore;
  const isPending = pending !== null && !isAnswered && pending.failure === null;
  const isOurs = pending?.monsterId === monster.id;
  const refusal = isAnswered && answer?.isRefusal ? answer.text : null;
  const error = isOurs ? (refusal ?? (isAnswered ? null : pending.failure)) : null;
  const gold = sheet?.gold ?? null;

  if (gold === null) return { cost, isPending, error, blocker: 'The gold carried isn’t known yet' };

  const blocker = gold < cost ? `Not enough gold carried: ${gold.toLocaleString('en-US')}` : null;

  return { cost, isPending, error, blocker };
}
