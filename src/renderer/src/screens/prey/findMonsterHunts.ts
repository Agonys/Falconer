import type { HuntSummary } from '@shared/views/HuntSummary';

/** The names of the hunts the monster is in, in the game's order. */
export function findMonsterHunts(hunts: HuntSummary[], monsterName: string): string[] {
  const wanted = monsterName.toLowerCase();

  return hunts
    .filter(({ monsters }) => monsters.some(({ name }) => name.toLowerCase() === wanted))
    .map(({ name }) => name);
}
