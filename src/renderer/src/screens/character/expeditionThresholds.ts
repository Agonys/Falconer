import type { Expedition } from '@shared/views/Expeditions';

/** Where on an expedition's bar the game pays guild points, and how many. */
export const THRESHOLDS = [
  { fraction: 0.25, points: 1 },
  { fraction: 0.5, points: 1 },
  { fraction: 1, points: 3 },
];

export function isExpeditionDone({ milestonesPaid }: Expedition): boolean {
  return milestonesPaid >= THRESHOLDS.length;
}

export function countPaidPoints({ milestonesPaid }: Expedition): number {
  return THRESHOLDS.slice(0, milestonesPaid).reduce((sum, { points }) => sum + points, 0);
}
