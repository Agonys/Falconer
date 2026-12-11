import { namePage } from '@main/logging/pageNames';
import type { ViewBounds } from '@shared/views/GameViewPlacement';
import { type BrowserWindow, WebContentsView } from 'electron';

const TRANSPARENT = '#00000000';
/** The game pages' own background: what a page shows before it has drawn. */
const COVER_COLOR = '#0b0d10';
/** A cover that hasn't drawn by then lets the move go ahead anyway. */
const PAINT_TIMEOUT_MS = 300;

/**
 * Solid boxes on a transparent page. `setCovers` resolves once they're on screen: after two
 * animation frames, as Multiview waited for its overlay.
 */
const COVERS_PAGE = `<!doctype html>
<html style="background: transparent">
  <body style="margin: 0; background: transparent; overflow: hidden">
    <script>
      window.setCovers = (areas) => {
        document.body.replaceChildren(
          ...areas.map(({ x, y, width, height }) => {
            const cover = document.createElement('div');
            cover.style.cssText =
              'position: fixed; background: ${COVER_COLOR}; left: ' + x + 'px; top: ' + y +
              'px; width: ' + width + 'px; height: ' + height + 'px';
            return cover;
          }),
        );
        return new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
      };
    </script>
  </body>
</html>`;

export interface PaneCovers {
  /**
   * Solid covers over these areas, resolved once they're drawn; an empty list hides them at
   * once.
   */
  show(areas: ViewBounds[]): Promise<void>;
  /** Back above the game views, after one was brought to the front. */
  raise(): void;
}

/**
 * A transparent page above the game views (below the overlay) that draws solid covers. A game
 * page under one is still on screen for Chromium, so it gets its new size and draws at it,
 * unseen; a hidden or out-of-window page doesn't. A plain native view would draw nothing over a
 * game view on Linux.
 */
export function createPaneCovers(window: BrowserWindow): PaneCovers {
  const view = new WebContentsView({
    // Its own partition: nothing shared with the site, and its zoom is its own.
    webPreferences: { partition: 'falconer-covers', sandbox: true, contextIsolation: true },
  });
  const { webContents } = view;
  namePage(webContents, 'covers');
  view.setBackgroundColor(TRANSPARENT);
  view.setVisible(false);
  window.contentView.addChildView(view);
  webContents
    .loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(COVERS_PAGE)}`)
    .catch(() => undefined);

  return {
    show(areas) {
      if (window.isDestroyed() || webContents.isDestroyed()) return Promise.resolve();
      if (areas.length === 0) {
        view.setVisible(false);
        return Promise.resolve();
      }

      const { width, height } = window.getContentBounds();
      view.setBounds({ x: 0, y: 0, width, height });
      view.setVisible(true);
      const painted = webContents.executeJavaScript(`setCovers(${JSON.stringify(areas)})`).then(
        () => undefined,
        () => undefined,
      );
      const timedOut = new Promise<void>((resolve) => setTimeout(resolve, PAINT_TIMEOUT_MS));

      return Promise.race([painted, timedOut]);
    },
    raise() {
      if (!window.isDestroyed()) window.contentView.addChildView(view);
    },
  };
}
