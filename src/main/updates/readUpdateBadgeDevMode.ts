import { logger } from '@main/logging/logger';
import { app } from 'electron';

/**
 * For development only (`FALCONER_UPDATE_BADGE=ready pnpm dev`): the tile row's update badge
 * shows a sample version, downloading or ready, to work on its design. Its restart only logs.
 */
export const UPDATE_BADGE_DEV_VARIABLE = 'FALCONER_UPDATE_BADGE';

export type UpdateBadgeDevMode = 'downloading' | 'ready';

const DEV_MODES: UpdateBadgeDevMode[] = ['downloading', 'ready'];

/** Never in the installed app. */
export function readUpdateBadgeDevMode(): UpdateBadgeDevMode | null {
  if (app.isPackaged) return null;

  const value = process.env[UPDATE_BADGE_DEV_VARIABLE];
  if (!value) return null;

  const devMode = DEV_MODES.find((mode) => mode === value);
  if (!devMode) {
    const known = DEV_MODES.join(', ');
    logger.warn(`${UPDATE_BADGE_DEV_VARIABLE}: unknown value ${value}, expected one of ${known}`);
    return null;
  }

  return devMode;
}
