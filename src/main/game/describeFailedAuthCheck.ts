/**
 * Why the site's sign-in check (`/api/auth/me`) failed, for the log: its status, the `error`
 * code its answer names (only that field: never the account), and how long it asked to wait.
 */
export function describeFailedAuthCheck(
  status: number,
  retryAfter: string | null,
  body: string | null,
): string {
  const parts = [`HTTP ${status}`];

  try {
    const { error } = Object(JSON.parse(body ?? '')) as { error?: unknown };
    if (typeof error === 'string' && error.length > 0) parts.push(`error "${error.slice(0, 80)}"`);
  } catch {
    // No JSON answer: the status says enough.
  }

  if (retryAfter) parts.push(`retry after ${retryAfter.slice(0, 20)} s`);

  return parts.join(', ');
}
