/** The game's messages say no seat count: these are the bosses whose room isn't for four. */
const SEATS: Record<string, number> = {
  paleWorm: 10,
  ascendingFerumbras: 15,
  deathstrike: 60,
  gnomevil: 60,
  abyssador: 60,
  theBaronFromBelow: 60,
  theCountOfTheCore: 60,
  theDukeOfTheDepths: 60,
};

export function dailyBossSeats(bossId: string): number {
  return SEATS[bossId] ?? 4;
}
