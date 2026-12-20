/**
 * The party's shared experience multiplier, by the game's own formula: it grows with the number
 * of different vocations. null with fewer than two members, as the game shows none then.
 */
export function partyShareBonus(party: { vocation: string }[] | null): number | null {
  if (!party || party.length < 2) return null;

  const vocations = Math.min(4, new Set(party.map((member) => member.vocation)).size);
  const bonus = 0.1 * vocations ** 2 - 0.2 * vocations + 1.3;

  return vocations >= 4 ? bonus - 0.1 : bonus;
}
