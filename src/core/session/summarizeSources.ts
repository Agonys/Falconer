import type { HuntTally } from './SessionState';

/** A cast is an attack, or a heal, when most of its batches had hits, or health back. */
const MOST = 0.5;

export interface SourceTotals {
  damage: Record<string, number>;
  healing: Record<string, number>;
}

function add(totals: Record<string, number>, source: string, value: number): void {
  if (value > 0) totals[source] = (totals[source] ?? 0) + value;
}

/**
 * The player's damage and healing by source. A spell or rune keeps what came with it when it
 * looks like that kind of cast: an attack hits with most casts; a heal gives health back with
 * most and isn't an attack (an attack's health back is leech). Otherwise what came with it was
 * the auto-attack's, or regeneration's, at the same moment: haste cast mid-fight hits nothing.
 */
export function summarizeSources(hunt: HuntTally): SourceTotals {
  const damage = { ...hunt.damageBySource };
  const healing = { ...hunt.healingBySource };

  for (const [cast, tally] of Object.entries(hunt.casts)) {
    const isAttack = tally.withHits >= tally.count * MOST;
    const isHeal = !isAttack && tally.withHealing >= tally.count * MOST;

    for (const [attack, value] of Object.entries(tally.hits))
      add(damage, isAttack ? cast : attack, value);
    if (isHeal) add(healing, cast, tally.healingSelf + tally.healingOthers);
    else add(healing, 'other', tally.healingSelf);
  }

  return { damage, healing };
}
