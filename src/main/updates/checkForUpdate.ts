/** What electron-updater's `checkForUpdates` answers; null when the updater is turned off. */
export interface UpdateCheckAnswer {
  isUpdateAvailable: boolean;
  updateInfo: { version: string };
}

export type UpdateCheckOutcome =
  | { kind: 'up-to-date' }
  | { kind: 'available'; version: string }
  | { kind: 'inactive' }
  | { kind: 'failed'; error: unknown }
  | { kind: 'timed-out' };

function toOutcome(answer: UpdateCheckAnswer | null): UpdateCheckOutcome {
  if (!answer) return { kind: 'inactive' };
  if (!answer.isUpdateAvailable) return { kind: 'up-to-date' };

  return { kind: 'available', version: answer.updateInfo.version };
}

/**
 * Asks for a newer release, but waits at most `timeoutMs`: a slow or offline network must not
 * keep the app from opening. A check that fails after the time is up is still handled.
 */
export async function checkForUpdate(
  check: () => Promise<UpdateCheckAnswer | null>,
  timeoutMs: number,
): Promise<UpdateCheckOutcome> {
  const checking = Promise.resolve()
    .then(check)
    .then(toOutcome, (error: unknown): UpdateCheckOutcome => ({ kind: 'failed', error }));

  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<UpdateCheckOutcome>((resolve) => {
    timer = setTimeout(() => resolve({ kind: 'timed-out' }), timeoutMs);
  });

  try {
    return await Promise.race([checking, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
