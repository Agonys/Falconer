import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { DomObserver } from '@page/dom/DomObserver';
import { Logger } from '@page/Logger';
import type { PageSettings } from '@page/PageSettings';

/** Store, NPC, Valuables, Auction and RMT in one window. */
const MARKET_SELECTOR = 'section.trade-window';
/** The game's own grip classes (Chat, Hunt Analyzer): its look and cursor. */
const GRIP_CLASS = 'resize-handle grip-bottom-right falconer-market-grip';
const GRIP_SELECTOR = '.falconer-market-grip';
/** Set while the size is ours, so turning it off gives the game's back. */
const SIZED_ATTRIBUTE = 'data-falconer-sized';
const STORAGE_KEY = 'falconer:market-size';
/** Smaller and the tabs and the auction's columns no longer fit. */
const MIN_WIDTH = 640;
const MIN_HEIGHT = 400;
/** The game's phone layout fills the screen: no grip there. */
const PHONE_LAYOUT = '(max-width: 640px), (max-height: 480px)';

interface MarketSize {
  width: number;
  height: number;
}

interface Resize {
  pointerId: number;
  startX: number;
  startY: number;
  start: MarketSize;
}

/**
 * Settings → Game views → Resizable market: a grip in the market's bottom right corner, like the
 * game's on Chat, resizes it. The size, in the page's own pixels, is kept per game view in the
 * page's `localStorage`. Nothing is sent to the game. See docs/page-tweaks.md, "Resizable market".
 */
export class MarketResizeController extends BaseController {
  readonly name = 'marketResize';

  private size: MarketSize | null = null;
  private resize: Resize | null = null;

  constructor(
    private readonly settings: PageSettings,
    private readonly domObserver: DomObserver,
  ) {
    super();
  }

  init(): void {
    this.size = readSize();
    addStyles(`
      ${MARKET_SELECTOR}[${SIZED_ATTRIBUTE}] { max-height: 96vh; }
      @media ${PHONE_LAYOUT} { ${GRIP_SELECTOR} { display: none; } }
    `);
    this.settings.onChange(() => this.update());
    this.domObserver.onChangedFrame(() => this.update());
  }

  private update(): void {
    const market = document.querySelector<HTMLElement>(MARKET_SELECTOR);
    if (!market) return;

    const grip = market.querySelector<HTMLElement>(`:scope > ${GRIP_SELECTOR}`);

    if (!this.settings.current.resizableMarket) {
      grip?.remove();
      clearSize(market);
      return;
    }

    if (!grip) market.append(this.createGrip(market));
    // Writes only on a change: the observer sees style and attribute changes.
    if (this.size && !market.hasAttribute(SIZED_ATTRIBUTE)) applySize(market, this.size);
  }

  private createGrip(market: HTMLElement): HTMLElement {
    const grip = document.createElement('div');
    grip.className = GRIP_CLASS;
    grip.title = 'Drag to resize; double-click for the game’s size';

    grip.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;

      event.preventDefault();
      pinCorner(market);
      const zoom = getZoom(market);
      const rect = market.getBoundingClientRect();
      this.resize = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        start: { width: rect.width / zoom, height: rect.height / zoom },
      };
      grip.setPointerCapture(event.pointerId);
      document.body.style.userSelect = 'none';
    });

    grip.addEventListener('pointermove', (event) => {
      const resize = this.resize;
      if (resize?.pointerId !== event.pointerId) return;

      const zoom = getZoom(market);
      const { left, top } = market.getBoundingClientRect();
      const width = clamp(
        resize.start.width + (event.clientX - resize.startX) / zoom,
        MIN_WIDTH,
        (window.innerWidth - left) / zoom,
      );
      const height = clamp(
        resize.start.height + (event.clientY - resize.startY) / zoom,
        MIN_HEIGHT,
        (window.innerHeight - top) / zoom,
      );
      applySize(market, { width: Math.round(width), height: Math.round(height) });
    });

    const end = (event: PointerEvent): void => {
      if (this.resize?.pointerId !== event.pointerId) return;

      this.resize = null;
      grip.releasePointerCapture(event.pointerId);
      document.body.style.userSelect = '';
      this.size = readStyleSize(market);
      writeSize(this.size);
    };
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);

    grip.addEventListener('dblclick', (event) => {
      event.preventDefault();
      this.size = null;
      writeSize(null);
      clearSize(market);
    });

    return grip;
  }
}

/**
 * The game centres the market with a transform until it's dragged. Growing from the bottom right
 * needs the top left fixed: placed where it is now, as the game does when a drag starts.
 */
function pinCorner(market: HTMLElement): void {
  if (getComputedStyle(market).transform === 'none') return;

  const before = market.getBoundingClientRect();
  const zoom = getZoom(market);
  market.style.transform = 'none';
  market.style.left = `${before.left / zoom}px`;
  market.style.top = `${before.top / zoom}px`;

  // A containing block other than the screen moves it: corrected by what it moved.
  const after = market.getBoundingClientRect();
  if (after.left !== before.left || after.top !== before.top) {
    market.style.left = `${(2 * before.left - after.left) / zoom}px`;
    market.style.top = `${(2 * before.top - after.top) / zoom}px`;
  }
}

function applySize(market: HTMLElement, { width, height }: MarketSize): void {
  const widthPx = `${width}px`;
  const heightPx = `${height}px`;

  if (!market.hasAttribute(SIZED_ATTRIBUTE)) market.setAttribute(SIZED_ATTRIBUTE, '');
  if (market.style.width !== widthPx) market.style.width = widthPx;
  if (market.style.height !== heightPx) market.style.height = heightPx;
}

function clearSize(market: HTMLElement): void {
  if (!market.hasAttribute(SIZED_ATTRIBUTE)) return;

  market.removeAttribute(SIZED_ATTRIBUTE);
  market.style.width = '';
  market.style.height = '';
}

function readStyleSize(market: HTMLElement): MarketSize | null {
  const width = Number.parseFloat(market.style.width);
  const height = Number.parseFloat(market.style.height);

  return width > 0 && height > 0 ? { width, height } : null;
}

/** The game's UI zoom (`--ui-zoom`): CSS pixels on the element are this many screen pixels. */
function getZoom(element: HTMLElement): number {
  const zoom = (element as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom;

  return typeof zoom === 'number' && zoom > 0 ? zoom : 1;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, Math.max(min, max)));
}

function isMarketSize(value: unknown): value is MarketSize {
  const { width, height } = Object(value) as Record<string, unknown>;

  return (
    typeof width === 'number' &&
    typeof height === 'number' &&
    width >= MIN_WIDTH &&
    height >= MIN_HEIGHT
  );
}

function readSize(): MarketSize | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isMarketSize(stored) ? stored : null;
  } catch (error) {
    Logger.warn('market size not read', error);
    return null;
  }
}

function writeSize(size: MarketSize | null): void {
  try {
    if (size) localStorage.setItem(STORAGE_KEY, JSON.stringify(size));
    else localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    Logger.warn('market size not saved', error);
  }
}
