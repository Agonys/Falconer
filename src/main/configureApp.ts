import { join } from 'node:path';
import { app } from 'electron';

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
 * Smaller image and GPU caches, released sooner. Always on, packaged or not, as in Multiview: with
 * four game views it was its biggest memory saving (about 5 GB down to 2.5 GB), with no lag noticed.
 */
function useLowEndDeviceMode(): void {
  app.commandLine.appendSwitch('enable-low-end-device-mode');
}

/** Runs before anything uses the data folder, the single-instance lock included. */
export function configureApp(): void {
  pinDataFolder();
  configureDebugging();
  useLowEndDeviceMode();
}
