import { logger } from '@main/logging/logger';
import { type BrowserWindow, dialog } from 'electron';
import type { BackgroundUpdates } from './BackgroundUpdates';

const BUTTONS = { RESTART: 0, LATER: 1 };

/** Restarting closes every character's game, so it asks first. */
async function confirmRestartToUpdate(window: BrowserWindow, version: string): Promise<boolean> {
  const { response } = await dialog.showMessageBox(window, {
    type: 'question',
    message: `Restart now to update to ${version}?`,
    detail: 'Every game closes and opens again. Otherwise it updates when you quit the app.',
    buttons: ['Restart', 'Later'],
    defaultId: BUTTONS.LATER,
    cancelId: BUTTONS.LATER,
    noLink: true,
  });

  return response === BUTTONS.RESTART;
}

/** The badge's "Restart": installs once the player confirms. */
export async function offerRestartToUpdate(
  window: BrowserWindow,
  updates: BackgroundUpdates,
): Promise<void> {
  const status = updates.currentStatus;
  if (status.kind !== 'ready') {
    logger.warn('restart to update asked with nothing downloaded: ignored');
    return;
  }

  logger.info('restart to update: asking the player', status.version);
  const isConfirmed = await confirmRestartToUpdate(window, status.version);
  if (!isConfirmed) {
    logger.info('restart to update: put off until the app quits');
    return;
  }

  updates.install();
}
