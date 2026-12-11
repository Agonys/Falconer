import { join } from 'node:path';

import { app, BrowserWindow, shell } from 'electron';
import { configureApp } from './configureApp';
import { createInvokeHandlers } from './ipc/createInvokeHandlers';
import { registerInvokeHandlers } from './ipc/registerInvokeHandlers';
import { logger } from './logging/logger';
import { namePage } from './logging/pageNames';
import { startLogging } from './logging/startLogging';
import { createStores } from './stores/createStores';
import type { BackgroundUpdates } from './updates/BackgroundUpdates';
import { checkForUpdateOnStart } from './updates/checkForUpdateOnStart';
import { createBackgroundUpdates } from './updates/createBackgroundUpdates';
import { offerRestartToUpdate } from './updates/offerRestartToUpdate';
import { createGameView } from './views/createGameView';
import { GameViews } from './views/GameViews';

const WINDOW_WIDTH_PX = 1440;
const WINDOW_HEIGHT_PX = 900;

const DEV_TOOLS_KEY = 'F12';

let mainWindow: BrowserWindow | null = null;

/** Without a menu there is no DevTools shortcut, so development gets F12 back. */
function addDevToolsHotkey(window: BrowserWindow): void {
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.key !== DEV_TOOLS_KEY) return;

    event.preventDefault();
    window.webContents.toggleDevTools();
  });
}

function logWindowLife(window: BrowserWindow): void {
  window.once('ready-to-show', () => logger.info('window shown'));
  window.webContents.on('did-finish-load', () => logger.info('window loaded'));
  window.on('closed', () => logger.info('window closed'));
}

/** Tells the window what happens in its game views: they take the mouse and the keyboard. */
function createGameViews(window: BrowserWindow): GameViews {
  const send: Electron.WebContents['send'] = (channel, ...payload) => {
    if (!window.isDestroyed()) window.webContents.send(channel, ...payload);
  };
  const gameViews = new GameViews(
    {
      createView: (slotId) =>
        createGameView(window, slotId, app.isPackaged, {
          onClick: () => send('game-views:focused', { slotId }),
          onKey: (key) => {
            logger.info(`game view ${slotId}: ${key.key} ${key.isDown ? 'down' : 'up'} → window`);
            send('game-views:key', key);
          },
        }),
      focusShell: () => window.webContents.focus(),
    },
    logger,
  );
  window.on('closed', () => gameViews.closeAll());

  return gameViews;
}

function createWindow(updates: BackgroundUpdates): BrowserWindow {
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
  namePage(window.webContents, 'window');
  logWindowLife(window);

  const stores = createStores(app.getPath('userData'));
  const gameViews = createGameViews(window);
  registerInvokeHandlers(
    window,
    createInvokeHandlers(
      stores,
      {
        getStatus: () => updates.currentStatus,
        restartToUpdate: () => {
          offerRestartToUpdate(window, updates).catch((error: unknown) =>
            logger.error('restart to update failed', error),
          );
        },
      },
      gameViews,
    ),
  );
  window.once('ready-to-show', () => window.show());

  // Alt arranges panes; with a menu, Electron would show the menu bar on every Alt.
  window.removeMenu();

  if (!app.isPackaged) addDevToolsHotkey(window);

  window.webContents.setWindowOpenHandler(({ url }) => {
    logger.info('link opened in the browser', url);
    void shell.openExternal(url);

    return { action: 'deny' };
  });

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  const loading = devServerUrl
    ? window.loadURL(devServerUrl)
    : window.loadFile(join(__dirname, '../renderer/index.html'));
  // The page's own failure is logged by did-fail-load; this only keeps the rejection handled.
  loading.catch(() => undefined);

  logger.info('window created', { widthPx: WINDOW_WIDTH_PX, heightPx: WINDOW_HEIGHT_PX });

  return window;
}

function start(): void {
  startLogging();

  app.on('second-instance', () => {
    logger.info('second launch: showing the open window instead');
    if (!mainWindow) return;

    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.on('window-all-closed', () => {
    logger.info('all windows closed: quitting');
    app.quit();
  });

  app
    .whenReady()
    .then(async () => {
      logger.info('Electron ready');
      const updates = createBackgroundUpdates(() => mainWindow);
      await checkForUpdateOnStart(updates, () => {
        mainWindow = createWindow(updates);
      });
    })
    .catch((error: unknown) => logger.crash('start failed', error));
}

configureApp();

// A second launch only brings the first one forward, and never touches its log.
if (app.requestSingleInstanceLock()) start();
else app.quit();
