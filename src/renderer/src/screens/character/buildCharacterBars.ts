import type { CharacterStats, ManaShield } from '@shared/views/GameViewCharacter';

/** As the game shows stamina: out of 12:00, low under 3:00. */
export const STAMINA_MAX_MINUTES = 12 * 60;
const STAMINA_LOW_MINUTES = 3 * 60;

export interface CharacterBar {
  label: string;
  percent: number;
  value: string;
  /** The fill's Tailwind class. */
  color: string;
  /** The Twitch viewer bonus applies (stamina ×1.5): said after the label, in Twitch violet. */
  hasTwitchBonus?: boolean;
  /** Its numbers in red: stamina under 3:00, as the game warns. */
  isLow?: boolean;
  /** A magic shield over the bar, in percents of the whole bar. */
  shieldPercent?: number;
  /** The experience bar's two halves of `value`, shown apart in the static layout. */
  parts?: { amounts: string; percent: string };
}

const numbers = new Intl.NumberFormat();

function percentOf(value: number, max: number): number {
  return max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
}

export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

function formatAmounts(value: number, max: number): string {
  return `${numbers.format(value)} / ${numbers.format(max)}`;
}

function buildExperienceBar(stats: CharacterStats, level: number | null): CharacterBar | null {
  const { experience, experienceNeeded } = stats;
  if (experience === null || experienceNeeded === null) return null;

  const percent = percentOf(experience, experienceNeeded);
  const shownPercent = (Math.floor(percent * 10) / 10).toFixed(1);

  return {
    label: level === null ? 'Next level' : `Level ${level} → ${level + 1}`,
    percent,
    value: `${formatAmounts(experience, experienceNeeded)} (${shownPercent}%)`,
    parts: {
      amounts: formatAmounts(experience, experienceNeeded),
      percent: `${shownPercent}%`,
    },
    color: 'bg-experience',
  };
}

function buildStaminaBar(stats: CharacterStats): CharacterBar | null {
  const { staminaMinutes } = stats;
  if (staminaMinutes === null) return null;

  const draining = stats.isStaminaDraining ? '' : ' (not draining)';

  return {
    label: `Stamina${draining}`,
    percent: percentOf(staminaMinutes, STAMINA_MAX_MINUTES),
    value: `${formatMinutes(staminaMinutes)} / ${formatMinutes(STAMINA_MAX_MINUTES)}`,
    color: 'bg-stamina',
    isLow: staminaMinutes < STAMINA_LOW_MINUTES,
    hasTwitchBonus: stats.hasTwitchStamina,
  };
}

function buildManaBar(stats: CharacterStats, shield: ManaShield | null, now: number): CharacterBar {
  const bar: CharacterBar = {
    label: 'Mana',
    percent: percentOf(stats.mana, stats.maxMana),
    value: formatAmounts(stats.mana, stats.maxMana),
    color: 'bg-mana',
  };
  if (!shield || shield.endsAt <= now) return bar;

  return { ...bar, shieldPercent: shield.percent };
}

/** The Character screen's bars: health, mana, then experience and stamina once the game said. */
export function buildCharacterBars(
  stats: CharacterStats,
  level: number | null,
  shield: ManaShield | null,
  now: number,
): CharacterBar[] {
  const bars: (CharacterBar | null)[] = [
    {
      label: 'Health',
      percent: percentOf(stats.health, stats.maxHealth),
      value: formatAmounts(stats.health, stats.maxHealth),
      color: 'bg-health-full',
    },
    buildManaBar(stats, shield, now),
    buildExperienceBar(stats, level),
    buildStaminaBar(stats),
  ];

  return bars.filter((bar) => bar !== null);
}
