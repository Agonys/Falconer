import { Logger } from '@main/logging/Logger';
import { namePage } from '@main/logging/pageNames';
import { type BrowserWindow, shell, type WebContents } from 'electron';
import { isSignInUrl } from './isSignInUrl';

const SIGN_IN_WIDTH_PX = 500;
const SIGN_IN_HEIGHT_PX = 650;

/**
 * Where a game page's pop-ups go. Google's sign-in opens as a child of the app window, keeping its
 * opener: it hands the credential back to the site's page, which the system browser can't do
 * (docs/sessions-and-modes.md). It shares the page's partition. Every other link opens in the
 * system browser, the sign-in window's own too. The sign-in windows close with their page.
 */
export function openPagePopups(window: BrowserWindow, page: WebContents, name: string): void {
  const signInWindows = new Set<BrowserWindow>();
  const closeAll = (): void => {
    for (const signInWindow of signInWindows) {
      if (!signInWindow.isDestroyed()) signInWindow.destroy();
    }
  };

  const handlePopups = (opener: WebContents, openerName: string): void => {
    opener.setWindowOpenHandler(({ url }) => {
      if (!isSignInUrl(url)) {
        Logger.info(`${openerName}: link opened in the browser`, url);
        if (/^https?:/.test(url)) void shell.openExternal(url);

        return { action: 'deny' };
      }

      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          parent: window,
          width: SIGN_IN_WIDTH_PX,
          height: SIGN_IN_HEIGHT_PX,
          autoHideMenuBar: true,
          // The partition is the opener's. The game page's preload stays with the game page.
          webPreferences: {
            preload: undefined,
            sandbox: true,
            contextIsolation: true,
            nodeIntegration: false,
            nodeIntegrationInSubFrames: false,
          },
        },
      };
    });
    opener.on('did-create-window', (signInWindow, { url }) => {
      const signInName = `${name} sign-in window`;
      const { origin, pathname } = new URL(url);
      Logger.info(`${signInName}: opened`, `${origin}${pathname}`);
      namePage(signInWindow.webContents, signInName);
      signInWindow.removeMenu();
      signInWindows.add(signInWindow);
      handlePopups(signInWindow.webContents, signInName);
      // A child window doesn't keep the app open once its parent is gone.
      const close = (): void => signInWindow.destroy();
      window.once('closed', close);
      signInWindow.once('closed', () => {
        Logger.info(`${signInName}: closed`);
        signInWindows.delete(signInWindow);
        window.off('closed', close);
      });
    });
  };

  handlePopups(page, name);
  // A page that died or is gone has nobody to hand the sign-in back to.
  page.on('render-process-gone', closeAll);
  page.once('destroyed', closeAll);
}
