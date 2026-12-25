import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type RestartSettings, toRestartSettings } from '@shared/settings/restartSettings';
import { app } from 'electron';
import { registerLibraryScheme } from './library/registerLibraryProtocol';
import { sanitizeAppSettings } from './settings/sanitizeAppSettings';

/** The logins will live in this folder: changing the name would log out every slot. */
const DATA_FOLDER_NAME = 'falconer';

const DEBUG_SWITCHES = ['remote-debugging-port', 'remote-debugging-pipe'];

/**
 * The packaged app is named "Falconer", which would move the data folder to ~/.config/Falconer.
 * Test copies started with --user-data-dir keep their own folder.
 */
function pinDataFolder(): void {
  if (app.commandLine.hasSwitch('user-data-dir')) return;

  app.setPath('userData', join(app.getPath('appData'), DATA_FOLDER_NAME));
}

/**
 * The installed app will hold logged-in accounts: nothing may attach to it from outside. From
 * source, `FALCONER_DEBUG_PORT=9301` opens a DevTools port to every page, the game views included.
 */
function configureDebugging(): void {
  if (app.isPackaged) {
    for (const name of DEBUG_SWITCHES) app.commandLine.removeSwitch(name);
    return;
  }

  const debugPort = process.env.FALCONER_DEBUG_PORT;
  if (debugPort) app.commandLine.appendSwitch('remote-debugging-port', debugPort);
}

/**
 * Chromium's switches must be set before the app is ready, ahead of the logger and `Settings`:
 * settings.json is read here on its own. Anything wrong with it gives the defaults.
 */
function readRestartSettings(): RestartSettings {
  const file = join(app.getPath('userData'), 'settings.json');

  return toRestartSettings(sanitizeAppSettings(readJson(file) ?? readJson(`${file}.bak`)));
}

function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return undefined;
  }
}

/**
 * Smaller image and GPU caches, released sooner. On by default, as in Multiview: with four game
 * views it was its biggest memory saving (about 5 GB down to 2.5 GB), with no lag noticed. Settings
 * → General turns it off, from the next start.
 */
function useLowEndDeviceMode({ lowEndDeviceMode }: RestartSettings): void {
  if (lowEndDeviceMode) app.commandLine.appendSwitch('enable-low-end-device-mode');
}

/**
 * Runs before anything uses the data folder, the single-instance lock included. Gives what the
 * app runs with of the settings read only now: Settings marks a change to them "Restart required".
 */
export function configureApp(): RestartSettings {
  pinDataFolder();
  configureDebugging();
  const restartSettings = readRestartSettings();
  useLowEndDeviceMode(restartSettings);
  registerLibraryScheme();

  return restartSettings;
}
