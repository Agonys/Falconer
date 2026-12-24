import type { DailyBoss, DailyBossEntry } from '@shared/views/DailyBosses';
import { describeBossLock } from './describeBossLock';

/** What a boss's fight takes of the stamina; the same for all of them. */
export const BOSS_STAMINA_MS = 600_000;

/** Why no room of the boss can be opened or joined now, as the game blocks it; null: one can. */
export function describeRoomBlock(
  boss: DailyBoss,
  { isInTown, staminaMs }: DailyBossEntry,
  now: number,
): string | null {
  if (!isInTown) return 'You are already out on an adventure — leave it before starting another.';

  const hasTimerEnded = boss.locked === 'cooldown' && (boss.availableAt ?? Infinity) <= now;
  if (boss.locked !== null && !hasTimerEnded) return describeBossLock(boss);
  if (staminaMs === null || staminaMs >= BOSS_STAMINA_MS) return null;

  const have = Math.floor(staminaMs / 60_000);

  return `You need ${BOSS_STAMINA_MS / 60_000} min of stamina for this room — you have ${have} min.`;
}
