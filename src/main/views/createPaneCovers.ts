import { namePage } from '@main/logging/pageNames';
import { type BrowserWindow, WebContentsView } from 'electron';
import type { Covers } from './GameViews';
import { restartCrashedPage } from './restartCrashedPage';

const TRANSPARENT = '#00000000';
/** The app's background (`--color-surface`), also what a game page shows before it has drawn. */
const COVER_COLOR = '#0b0d10';
/** The spinner's ring (`--color-line`) and its turning edge (`--color-focus`). */
const SPINNER_RING_COLOR = '#252a32';
const SPINNER_EDGE_COLOR = '#38bdf8';
/** A cover that hasn't drawn by then lets the move go ahead anyway. */
const PAINT_TIMEOUT_MS = 300;

/**
 * Solid boxes on a transparent page, with holes where a game view must still show, and a
 * spinner in the middle of each loading tile (as Multiview's overlay). `setCovers` resolves once
 * they're on screen: after two animation frames, as Multiview waited for its overlay.
 */
const COVERS_PAGE = `<!doctype html>
<html style="background: transparent">
  <head>
    <style>
      body { margin: 0; background: transparent; overflow: hidden; }
      .cover { position: fixed; background: ${COVER_COLOR}; }
      .spinner {
        position: fixed;
        width: 32px;
        height: 32px;
        margin: -16px 0 0 -16px;
        box-sizing: border-box;
        border: 3px solid ${SPINNER_RING_COLOR};
        border-top-color: ${SPINNER_EDGE_COLOR};
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
    </style>
  </head>
  <body>
    <script>
      const rect = ({ x, y, width, height }) =>
        'M' + x + ' ' + y + 'h' + width + 'v' + height + 'h' + -width + 'z';
      window.setCovers = ({ areas, holes, spinners }) => {
        const covers = areas.map((area) => {
          const cover = document.createElement('div');
          cover.className = 'cover';
          cover.style.cssText =
            'left: ' + area.x + 'px; top: ' + area.y + 'px; width: ' + area.width +
            'px; height: ' + area.height + 'px';
          if (holes.length > 0) {
            const local = (hole) => ({ ...hole, x: hole.x - area.x, y: hole.y - area.y });
            const path = [area, ...holes].map((box, index) =>
              rect(index === 0 ? { ...box, x: 0, y: 0 } : local(box)),
            );
            cover.style.clipPath = 'path(evenodd, "' + path.join(' ') + '")';
          }
          return cover;
        });
        const turning = spinners.map(({ x, y, width, height }) => {
          const spinner = document.createElement('div');
          spinner.className = 'spinner';
          spinner.style.cssText = 'left: ' + (x + width / 2) + 'px; top: ' + (y + height / 2) + 'px';
          return spinner;
        });
        document.body.replaceChildren(...covers, ...turning);
        return new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
      };
    </script>
  </body>
</html>`;

export interface PaneCovers {
  /** Covers resolved once they're drawn; no areas hides them at once. */
  show(covers: Covers): Promise<void>;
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
  const load = (): Promise<void> =>
    webContents.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(COVERS_PAGE)}`);
  load().catch(() => undefined);
  restartCrashedPage(webContents, 'covers', load, { onGone: () => view.setVisible(false) });

  return {
    show(covers) {
      if (window.isDestroyed() || webContents.isDestroyed()) return Promise.resolve();
      if (covers.areas.length === 0) {
        view.setVisible(false);
        return Promise.resolve();
      }

      const { width, height } = window.getContentBounds();
      view.setBounds({ x: 0, y: 0, width, height });
      view.setVisible(true);
      const painted = webContents.executeJavaScript(`setCovers(${JSON.stringify(covers)})`).then(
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
