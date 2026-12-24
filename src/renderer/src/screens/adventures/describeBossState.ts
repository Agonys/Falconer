import type { DailyBoss } from '@shared/views/DailyBosses';
import { formatTimeLeft } from './formatTimeLeft';

export interface BossState {
  kind: 'available' | 'timer' | 'locked';
  text: string;
}

const AVAILABLE: BossState = { kind: 'available', text: 'Available' };

/** A fought boss waits for the daily reset; one whose timer ran out is available again. */
export function describeBossState({ locked, availableAt }: DailyBoss, now: number): BossState {
  if (locked === null) return AVAILABLE;
  if (locked !== 'cooldown' || availableAt === null) return { kind: 'locked', text: 'Locked' };
  if (availableAt <= now) return AVAILABLE;

  return { kind: 'timer', text: `Available again in ${formatTimeLeft(availableAt - now)}` };
}
