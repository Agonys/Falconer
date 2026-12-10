import { join } from 'node:path';

import { app, BrowserWindow, shell } from 'electron';
import { createInvokeHandlers } from './ipc/createInvokeHandlers';
import { registerInvokeHandlers } from './ipc/registerInvokeHandlers';
import { createStores } from './stores/createStores';

const WINDOW_WIDTH_PX = 1440;
const WINDOW_HEIGHT_PX = 900;

const DEV_TOOLS_KEY = 'F12';

/** Without a menu there is no DevTools shortcut, so development gets F12 back. */
function addDevToolsHotkey(window: BrowserWindow): void {
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.key !== DEV_TOOLS_KEY) return;

    event.preventDefault();
    window.webContents.toggleDevTools();
  });
}

function createWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: WINDOW_WIDTH_PX,
    height: WINDOW_HEIGHT_PX,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#0b0d10',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
    },
  });

  registerInvokeHandlers(window, createInvokeHandlers(createStores(app.getPath('userData'))));
  window.once('ready-to-show', () => window.show());

  // Alt arranges panes; with a menu, Electron would show the menu bar on every Alt.
  window.removeMenu();

  if (!app.isPackaged) addDevToolsHotkey(window);

  window.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);

    return { action: 'deny' };
  });

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (devServerUrl) void window.loadURL(devServerUrl);
  else void window.loadFile(join(__dirname, '../renderer/index.html'));

  return window;
}

if (!app.requestSingleInstanceLock()) app.quit();

void app.whenReady().then(createWindow);

app.on('window-all-closed', () => app.quit());
