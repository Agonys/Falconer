import type { Boss } from '@shared/views/Bosstiary';

export interface BossDefault {
  stars: number;
  label: string;
  /** Its star is open: it can be chosen. */
  isOpen: boolean;
}

/** What one, two and three stars cost on each run, as the game's own list has it. */
const STAR_POINTS = [5, 10, 15];
const STAR_GOLD: Record<number, number[]> = {
  1: [20_000, 55_000, 100_000],
  2: [50_000, 135_000, 250_000],
  3: [90_000, 240_000, 450_000],
  4: [150_000, 400_000, 750_000],
};

/** The choices of a boss's "Default": none, then one to three stars with their cost. */
export function listBossDefaults({ stars, classification }: Boss): BossDefault[] {
  const gold = STAR_GOLD[classification] ?? STAR_GOLD[1];
  const choices = STAR_POINTS.map((points, index) => ({
    stars: index + 1,
    label: `${'★'.repeat(index + 1)} ${points} pts · ${gold[index] / 1000}k`,
    isOpen: index < stars,
  }));

  return [{ stars: 0, label: 'None', isOpen: true }, ...choices];
}
