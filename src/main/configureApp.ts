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

/** The installed app will hold logged-in accounts: nothing may attach to it from outside. */
function removeDebugSwitches(): void {
  if (!app.isPackaged) return;

  for (const name of DEBUG_SWITCHES) app.commandLine.removeSwitch(name);
}

/** Runs before anything uses the data folder, the single-instance lock included. */
export function configureApp(): void {
  pinDataFolder();
  removeDebugSwitches();
}
