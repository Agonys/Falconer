import PAGE_SCRIPT from 'virtual:page-script';
import type { Logger } from '@main/logging/logger';
import type { GameViewSettings } from '@shared/settings/AppSettings';
import type { WindowSpots } from '@shared/windowSpots/WindowSpot';
import type { WebContents } from 'electron';

const SITE_ORIGIN = 'https://huntera.com.br';

/** What the tweaks start with on every load. */
export interface PageTweaksState {
  settings: GameViewSettings;
  windowSpots: WindowSpots;
}

export interface PageTweaks {
  /** Sends changed settings to the page, if the tweaks run in it. */
  applySettings(settings: GameViewSettings): void;
  /** Sends the window spots, after any game view saved one. */
  applyWindowSpots(spots: WindowSpots): void;
}

function isSitePage(url: string): boolean {
  try {
    return new URL(url).origin === SITE_ORIGIN;
  } catch {
    return false;
  }
}

function callPage(method: 'applySettings' | 'applyWindowSpots', value: unknown): string {
  return `window.falconerPage?.${method}(${JSON.stringify(value)});`;
}

/**
 * Runs the tweaks (`src/page/`, built into PAGE_SCRIPT) in the game view's page on every load of
 * the site, in the page's own world: they reach the game's code through its chunks. Main sends
 * the settings and window spots in; the page's only message back is a moved window, through its
 * preload (`preload/game.ts`). See docs/page-tweaks.md.
 */
export function runPageTweaks(
  webContents: WebContents,
  pageName: string,
  getState: () => PageTweaksState,
  logger: Logger,
): PageTweaks {
  let isRunning = false;
  const run = (script: string, what: string): void => {
    webContents
      .executeJavaScript(script)
      .catch((error: unknown) => logger.error(`${pageName}: ${what} failed`, error));
  };
  const send = (method: 'applySettings' | 'applyWindowSpots', value: unknown): void => {
    if (!isRunning || webContents.isDestroyed()) return;

    run(callPage(method, value), method);
  };

  webContents.on('did-start-navigation', ({ isMainFrame, isSameDocument }) => {
    if (isMainFrame && !isSameDocument) isRunning = false;
  });
  webContents.on('dom-ready', () => {
    if (!isSitePage(webContents.getURL())) return;

    isRunning = true;
    const { settings, windowSpots } = getState();
    run(
      [
        PAGE_SCRIPT,
        callPage('applyWindowSpots', windowSpots),
        callPage('applySettings', settings),
      ].join('\n'),
      'tweaks',
    );
    logger.info(`${pageName}: tweaks started`);
  });

  return {
    applySettings: (settings) => send('applySettings', settings),
    applyWindowSpots: (spots) => send('applyWindowSpots', spots),
  };
}
