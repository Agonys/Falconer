import type { HuntSummary } from '@shared/views/HuntSummary';

/** The hunts the monster is in, in the game's order. */
export function findMonsterHunts(hunts: HuntSummary[], monsterName: string): HuntSummary[] {
  const wanted = monsterName.toLowerCase();

  return hunts.filter(({ monsters }) => monsters.some(({ name }) => name.toLowerCase() === wanted));
}
