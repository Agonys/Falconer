const DAY_MS = 86_400_000;

/** The account as the game's character card says it: `Free`, `Premium · 12 days left`. */
export function describeAccount(
  isPremium: boolean | null,
  premiumEndsAt: number | null,
  now: number,
): string {
  if (isPremium === null) return '—';
  if (!isPremium) return 'Free';
  if (premiumEndsAt === null) return 'Premium';

  const daysLeft = Math.max(1, Math.ceil((premiumEndsAt - now) / DAY_MS));

  return `Premium · ${daysLeft === 1 ? '1 day' : `${daysLeft} days`} left`;
}
