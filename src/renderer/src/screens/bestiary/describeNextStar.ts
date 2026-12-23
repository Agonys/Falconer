import type { Boss } from '@shared/views/Bosstiary';

/** `15 more kills for the next star`. */
export function describeNextStar({ kills, nextStarAt }: Boss): string {
  if (nextStarAt === null) return 'All three stars open';

  const left = Math.max(0, nextStarAt - kills);

  return `${left.toLocaleString('en-US')} more ${left === 1 ? 'kill' : 'kills'} for the next star`;
}
