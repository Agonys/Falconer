import PAGE_SCRIPT from 'virtual:page-script';
import type { Logger } from '@main/logging/logger';
import type { GameViewSettings } from '@shared/settings/AppSettings';
import type { WebContents } from 'electron';

const SITE_ORIGIN = 'https://huntera.com.br';

export interface PageTweaks {
  /** Sends changed settings to the page, if the tweaks run in it. */
  applySettings(settings: GameViewSettings): void;
}

function isSitePage(url: string): boolean {
  try {
    return new URL(url).origin === SITE_ORIGIN;
  } catch {
    return false;
  }
}

function applySettingsScript(settings: GameViewSettings): string {
  return `window.falconerPage?.applySettings(${JSON.stringify(settings)});`;
}

/**
 * Runs the tweaks (`src/page/`, built into PAGE_SCRIPT) in the game view's page on every load of
 * the site, in the page's own world: they reach the game's code through its chunks. Nothing is
 * exposed to the page: main sends the settings in, the page sends nothing back but its console.
 * See docs/page-tweaks.md.
 */
export function runPageTweaks(
  webContents: WebContents,
  pageName: string,
  getSettings: () => GameViewSettings,
  logger: Logger,
): PageTweaks {
  let isRunning = false;
  const run = (script: string, what: string): void => {
    webContents
      .executeJavaScript(script)
      .catch((error: unknown) => logger.error(`${pageName}: ${what} failed`, error));
  };

  webContents.on('did-start-navigation', ({ isMainFrame, isSameDocument }) => {
    if (isMainFrame && !isSameDocument) isRunning = false;
  });
  webContents.on('dom-ready', () => {
    if (!isSitePage(webContents.getURL())) return;

    isRunning = true;
    run(`${PAGE_SCRIPT}\n${applySettingsScript(getSettings())}`, 'tweaks');
    logger.info(`${pageName}: tweaks started`);
  });

  return {
    applySettings: (settings) => {
      if (!isRunning || webContents.isDestroyed()) return;

      run(applySettingsScript(settings), 'settings');
    },
  };
}
