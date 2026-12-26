const marketDateFormat = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** As the game writes a market date: `12/23/2026, 12:25 PM`. */
export function formatMarketDate(atMs: number): string {
  return marketDateFormat.format(atMs);
}
