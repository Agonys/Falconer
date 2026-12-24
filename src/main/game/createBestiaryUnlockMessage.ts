import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import { bestiaryUnlockCost } from '@shared/bestiary/bestiaryUnlockCost';
import { killsThrough } from '@shared/bestiary/killsThrough';
import type { MonsterStats } from '@shared/views/Cyclopedia';

/**
 * The one message the "Unlock" button sends; null unless the monster's next stage is complete and
 * the gold carried pays for it.
 */
export function createBestiaryUnlockMessage(
  state: SessionState,
  monsterId: string,
  stats: MonsterStats | undefined,
): GameMessage | null {
  if (!stats || stats.killsRequired <= 0 || state.gold === null) return null;

  const tier = (state.bestiaryStages[monsterId] ?? 0) + 1;
  const kills = state.bestiary?.[monsterId] ?? 0;
  if (kills < killsThrough(tier + 1, stats.killsRequired)) return null;
  if (state.gold < bestiaryUnlockCost(stats.killsRequired, stats.experience, tier)) return null;

  return { type: 'bestiary-unlock', monsterId };
}
