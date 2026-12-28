import type { HuntKillRate, HuntKillRates, HuntLaps } from '@shared/views/HuntKillRates';

/** By character name. */
export type StoredKillRates = Record<string, HuntKillRates>;

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function parseKills(stored: unknown): Record<string, number> {
  const counts = Object.entries(Object(stored)).filter((entry): entry is [string, number] =>
    isCount(entry[1]),
  );

  return Object.fromEntries(counts);
}

function parseLaps(stored: unknown): HuntLaps | null {
  const { tier, count, ms, kills } = Object(stored);
  if (!isCount(count) || !isCount(ms) || count === 0) return null;

  return { tier: isCount(tier) ? tier : null, count, ms, kills: parseKills(kills) };
}

function parseRate(stored: unknown): HuntKillRate | null {
  const { countedMs, kills, laps } = Object(stored);
  if (!isCount(countedMs)) return null;

  const read = parseLaps(laps);

  return { countedMs, kills: parseKills(kills), ...(read && { laps: read }) };
}

/** `kill-rates.json`; a hunt that is wrong goes alone. null: not the file. */
export function parseKillRates(stored: unknown): StoredKillRates | null {
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return null;

  return Object.fromEntries(
    Object.entries(stored).map(([character, hunts]) => [
      character,
      Object.fromEntries(
        Object.entries(Object(hunts)).flatMap(([huntId, value]) => {
          const rate = parseRate(value);

          return rate ? [[huntId, rate]] : [];
        }),
      ),
    ]),
  );
}
