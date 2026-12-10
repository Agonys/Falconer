import { join } from 'node:path';

import { app, BrowserWindow, shell } from 'electron';

const WINDOW_WIDTH_PX = 1440;
const WINDOW_HEIGHT_PX = 900;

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

  window.once('ready-to-show', () => window.show());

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
