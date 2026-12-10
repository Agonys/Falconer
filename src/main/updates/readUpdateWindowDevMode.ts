import { logger } from '@main/logging/logger';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
import { app } from 'electron';

/**
 * For development only (`FALCONER_UPDATE_WINDOW=check pnpm dev`): `check` runs the real check
 * from source (`dev-app-update.yml`); `hold`, `hold:downloading` and `hold:ready` keep the update
 * window open in that state, to work on its design.
 */
export const UPDATE_WINDOW_DEV_VARIABLE = 'FALCONER_UPDATE_WINDOW';

const SAMPLE_VERSION = '9.9.9';
const SAMPLE_PERCENT = 42;

export type UpdateWindowDevMode = { kind: 'check' } | { kind: 'hold'; state: UpdateWindowState };

const DEV_MODES: Record<string, UpdateWindowDevMode> = {
  check: { kind: 'check' },
  hold: { kind: 'hold', state: { kind: 'checking' } },
  'hold:downloading': {
    kind: 'hold',
    state: { kind: 'downloading', version: SAMPLE_VERSION, percent: SAMPLE_PERCENT },
  },
  'hold:ready': { kind: 'hold', state: { kind: 'ready', version: SAMPLE_VERSION } },
};

/** Never in the installed app: a player can't change how it starts. */
export function readUpdateWindowDevMode(): UpdateWindowDevMode | null {
  if (app.isPackaged) return null;

  const value = process.env[UPDATE_WINDOW_DEV_VARIABLE];
  if (!value) return null;

  const devMode = Object.hasOwn(DEV_MODES, value) ? DEV_MODES[value] : undefined;
  if (!devMode) {
    const known = Object.keys(DEV_MODES).join(', ');
    logger.warn(`${UPDATE_WINDOW_DEV_VARIABLE}: unknown value ${value}, expected one of ${known}`);
    return null;
  }

  return devMode;
}
