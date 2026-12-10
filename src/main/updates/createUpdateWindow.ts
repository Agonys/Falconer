import { join } from 'node:path';
import { logger } from '@main/logging/logger';
import { namePage } from '@main/logging/pageNames';
import { BrowserWindow } from 'electron';

const UPDATE_WINDOW_WIDTH_PX = 360;
const UPDATE_WINDOW_HEIGHT_PX = 240;

/** The small window shown while the start-up check runs, before the main window exists. */
export function createUpdateWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: UPDATE_WINDOW_WIDTH_PX,
    height: UPDATE_WINDOW_HEIGHT_PX,
    show: false,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    center: true,
    title: 'Falconer',
    backgroundColor: '#0b0d10',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
    },
  });
  namePage(window.webContents, 'update window');
  window.once('ready-to-show', () => window.show());

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  const loading = devServerUrl
    ? window.loadURL(`${devServerUrl}/update.html`)
    : window.loadFile(join(__dirname, '../renderer/update.html'));
  // The page's own failure is logged by did-fail-load; this only keeps the rejection handled.
  loading.catch(() => undefined);

  logger.info('update window created');

  return window;
}
