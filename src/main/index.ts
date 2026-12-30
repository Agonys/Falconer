import { join } from 'node:path';
import { SavedWindowSpots } from '@features/windowPositions/main';
import { MessageRecorder } from '@main/game/MessageRecorder';
import { app, BrowserWindow, net, shell } from 'electron';
import { createChangelog } from './changelog/createChangelog';
import { configureApp } from './configureApp';
import { DropHistoryKeeper } from './drops/DropHistoryKeeper';
import { createInvokeHandlers } from './ipc/createInvokeHandlers';
import { registerInvokeHandlers } from './ipc/registerInvokeHandlers';
import { killRates } from './killRates/KillRateKeeper';
import { GameLibrary } from './library/GameLibrary';
import { serveLibrary } from './library/registerLibraryProtocol';
import { Logger } from './logging/Logger';
import { namePage } from './logging/pageNames';
import { startLogging } from './logging/startLogging';
import { CustomSounds } from './notifications/CustomSounds';
import { quitOnSignals } from './quitOnSignals';
import { Settings } from './settings/Settings';
import { createStores } from './stores/createStores';
import { writeFirstSettings } from './stores/writeFirstSettings';
import type { BackgroundUpdates } from './updates/BackgroundUpdates';
import { checkForUpdateOnStart } from './updates/checkForUpdateOnStart';
import { createBackgroundUpdates } from './updates/createBackgroundUpdates';
import { offerRestartToUpdate } from './updates/offerRestartToUpdate';
import { createPageLayers } from './views/createPageLayers';
import { restartCrashedPage } from './views/restartCrashedPage';

const WINDOW_WIDTH_PX = 1440;
const WINDOW_HEIGHT_PX = 900;

/** The system's own window buttons, over the top row: its colours, its height less the border. */
const TITLE_BAR_OVERLAY = { color: '#13161b', symbolColor: '#8a929e', height: 55 };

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
  window.once('ready-to-show', () => Logger.info('window shown'));
  window.webContents.on('did-finish-load', () => Logger.info('window loaded'));
  window.on('closed', () => Logger.info('window closed'));
}

function createWindow(updates: BackgroundUpdates): BrowserWindow {
  const window = new BrowserWindow({
    width: WINDOW_WIDTH_PX,
    height: WINDOW_HEIGHT_PX,
    show: false,
    // No title bar: the top row moves the window, and Electron puts the system's buttons on it.
    titleBarStyle: 'hidden',
    titleBarOverlay: TITLE_BAR_OVERLAY,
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
  writeFirstSettings(app.getPath('userData'), stores.settings);
  const changelog = createChangelog(app.getPath('userData'), stores.changelog);
  const settings = new Settings(stores.settings);
  Logger.keepDebugLines(settings.current.devMode.debugLog);
  MessageRecorder.turn(settings.current.devMode.recordMessages);
  settings.onChange(({ devMode }) => {
    Logger.keepDebugLines(devMode.debugLog);
    MessageRecorder.turn(devMode.recordMessages);
  });
  const windowSpots = new SavedWindowSpots(stores.windowSpots);
  const customSounds = new CustomSounds(app.getPath('userData'));
  const library = new GameLibrary(join(app.getPath('userData'), 'library'), (url) =>
    net.fetch(url),
  );
  serveLibrary(library);
  killRates.use(stores.killRates);
  const drops = new DropHistoryKeeper(stores.drops);
  window.on('closed', () => {
    drops.flush();
    killRates.flush();
  });
  quitOnSignals(() => {
    killRates.flush();
    drops.flush();

    return MessageRecorder.close();
  });
  const pageLayers = createPageLayers(
    window,
    app.isPackaged,
    settings,
    windowSpots,
    customSounds,
    library,
    restartSettings,
    drops,
    changelog,
  );
  registerInvokeHandlers(
    window.webContents,
    createInvokeHandlers(
      stores,
      {
        getStatus: () => updates.currentStatus,
        restartToUpdate: () => {
          offerRestartToUpdate(window, updates).catch((error: unknown) =>
            Logger.error('restart to update failed', error),
          );
        },
      },
      pageLayers,
      library,
      settings,
      drops,
      changelog,
    ),
  );
  window.once('ready-to-show', () => window.show());

  // Alt arranges panes; with a menu, Electron would show the menu bar on every Alt.
  window.removeMenu();

  if (!app.isPackaged) addDevToolsHotkey(window);

  window.webContents.setWindowOpenHandler(({ url }) => {
    Logger.info('link opened in the browser', url);
    void shell.openExternal(url);

    return { action: 'deny' };
  });

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  const load = (): Promise<void> =>
    devServerUrl
      ? window.loadURL(devServerUrl)
      : window.loadFile(join(__dirname, '../renderer/index.html'));
  // The page's own failure is logged by did-fail-load; this only keeps the rejection handled.
  load().catch(() => undefined);
  restartCrashedPage(window.webContents, 'window', load, {
    // What the dead page had put over the game views goes: the new one starts with nothing open.
    onGone: () => pageLayers.overlay.show({ kind: 'none' }),
  });

  Logger.info('window created', { widthPx: WINDOW_WIDTH_PX, heightPx: WINDOW_HEIGHT_PX });

  return window;
}

function start(): void {
  startLogging();

  app.on('second-instance', () => {
    Logger.info('second launch: showing the open window instead');
    if (!mainWindow) return;

    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.on('window-all-closed', () => {
    Logger.info('all windows closed: quitting');
    app.quit();
  });

  app
    .whenReady()
    .then(async () => {
      Logger.info('Electron ready');
      const updates = createBackgroundUpdates(() => mainWindow);
      await checkForUpdateOnStart(updates, () => {
        mainWindow = createWindow(updates);
      });
    })
    .catch((error: unknown) => Logger.crash('start failed', error));
}

/** What the app runs with of the settings read only at start. */
const restartSettings = configureApp();

// A second launch only brings the first one forward, and never touches its log.
if (app.requestSingleInstanceLock()) start();
else app.quit();
