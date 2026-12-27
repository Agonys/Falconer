import type { HuntKillRate, HuntKillRates } from '@shared/views/HuntKillRates';

/** By character name. */
export type StoredKillRates = Record<string, HuntKillRates>;

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function parseRate(stored: unknown): HuntKillRate | null {
  const { countedMs, kills } = Object(stored);
  if (!isCount(countedMs)) return null;

  const counts = Object.entries(Object(kills)).filter((entry): entry is [string, number] =>
    isCount(entry[1]),
  );

  return { countedMs, kills: Object.fromEntries(counts) };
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
