import type { HuntSummary } from '@shared/views/HuntSummary';
import { findMonsterHunts } from './findMonsterHunts';

/** Whether the monster is in the hunt the character is on; false off a hunt. */
export function isHuntedMonster(currentHunt: HuntSummary | null, monsterName: string): boolean {
  return currentHunt !== null && findMonsterHunts([currentHunt], monsterName).length > 0;
}
