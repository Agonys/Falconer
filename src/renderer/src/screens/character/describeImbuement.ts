import type { SheetImbuement } from '@shared/views/CharacterSheet';

/** The game's names for the three powers, in order; its imbuement names begin with one. */
const POWERS = ['Basic', 'Intricate', 'Powerful'];
const POWER_PREFIX = /^(Basic|Intricate|Powerful)\s+/;
/** Below this share of its whole time, the time left is marked, as the game does. */
const LOW_TIME_SHARE = 0.2;

export interface ImbuementDescription {
  /** `Vampirism`. */
  name: string;
  /** `Basic`. */
  power: string;
  /** `19h 5m`: hunting time, rounded up to a minute. */
  timeLeft: string;
  isLow: boolean;
}

function formatTimeLeft(remainingMs: number): string {
  const minutes = Math.max(1, Math.ceil(remainingMs / 60_000));
  const hours = Math.floor(minutes / 60);

  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export function describeImbuement(imbuement: SheetImbuement): ImbuementDescription {
  const { name, tier, remainingMs, totalMs } = imbuement;

  return {
    name: name.replace(POWER_PREFIX, ''),
    power: POWERS[tier - 1] ?? `Tier ${tier}`,
    timeLeft: formatTimeLeft(remainingMs),
    isLow: totalMs > 0 && remainingMs / totalMs < LOW_TIME_SHARE,
  };
}
