import { BaseController } from '@page/BaseController';
import type { DomObserver } from '@page/dom/DomObserver';
import { Logger } from '@page/Logger';

/** The game draws the character once into this, and again only when the outfit changes. */
const PORTRAIT_SELECTOR = '#header-portrait canvas';
/** The header around it, with the character's name: another name means another drawing. */
const HEADER_SELECTOR = '.header-character';
/** Character details, where the outfit and its colours are changed. The game hides it with `hidden`. */
const OUTFIT_WINDOW_SELECTOR = 'section.outfit-window';
/**
 * The game may draw a moment after the trigger (its sprites load, the server confirms the
 * outfit): a few reads, and only a portrait that changed is sent.
 */
const READ_AFTER_MS = [300, 1500, 4000];
/**
 * The header's canvas is there before the game draws in it (the character list, loading): until
 * it holds a drawing, it's read this often, for at most `WAIT_FOR_DRAWING_MS`.
 */
const DRAWING_CHECK_MS = 500;
const WAIT_FOR_DRAWING_MS = 5 * 60_000;

/**
 * The character's portrait for the app's top bar, read from the game's own header canvas.
 * Canvas pixels don't show in the DOM, so it's read when they can change: once the game has drawn
 * in the header's canvas (checked every 0.5 s until then), and when character details is used or
 * closed. Only reads the page.
 */
export class PortraitController extends BaseController {
  readonly name = 'portrait';

  private canvas: HTMLCanvasElement | null = null;
  private headerText: string | null = null;
  private isOutfitWindowOpen = false;
  private lastSent: string | null = null;
  private readonly timers = new Set<number>();
  private drawingWait: number | null = null;

  constructor(private readonly domObserver: DomObserver) {
    super();
  }

  init(): void {
    this.domObserver.onChangedFrame(() => this.check());
    // A choice saved while the window stays open.
    document.addEventListener(
      'click',
      (event) => {
        if (event.target instanceof Element && event.target.closest(OUTFIT_WINDOW_SELECTOR)) {
          this.readSoon();
        }
      },
      { capture: true, passive: true },
    );
    this.check();
  }

  private check(): void {
    const canvas = document.querySelector<HTMLCanvasElement>(PORTRAIT_SELECTOR);
    if (canvas !== this.canvas) {
      this.canvas = canvas;
      this.lastSent = null;
      if (canvas) this.waitForDrawing();
    }

    // The same canvas may be drawn again for another character (back through the list).
    const headerText = document.querySelector(HEADER_SELECTOR)?.textContent ?? null;
    if (headerText !== this.headerText) {
      const isFirst = this.headerText === null;
      this.headerText = headerText;
      if (!isFirst && canvas) this.readSoon();
    }

    const isOpen = document.querySelector(`${OUTFIT_WINDOW_SELECTOR}:not([hidden])`) !== null;
    if (this.isOutfitWindowOpen && !isOpen) this.readSoon();
    this.isOutfitWindowOpen = isOpen;
  }

  /** Read as soon as the game has drawn the character, once the game is loaded. */
  private waitForDrawing(): void {
    if (this.drawingWait !== null) clearInterval(this.drawingWait);

    const startedAt = Date.now();
    const tryRead = (): void => {
      const isDone = this.read() || !this.canvas?.isConnected;
      if (isDone || Date.now() - startedAt > WAIT_FOR_DRAWING_MS) {
        if (this.drawingWait !== null) clearInterval(this.drawingWait);
        this.drawingWait = null;
      }
    };
    this.drawingWait = window.setInterval(tryRead, DRAWING_CHECK_MS);
    tryRead();
  }

  private readSoon(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    for (const delay of READ_AFTER_MS) {
      const timer = window.setTimeout(() => {
        this.timers.delete(timer);
        this.read();
      }, delay);
      this.timers.add(timer);
    }
  }

  /** Whether the canvas held a drawing (sent if it changed). */
  private read(): boolean {
    const { canvas } = this;
    if (!canvas?.isConnected || canvas.width === 0 || canvas.height === 0) return false;

    let portrait: string;
    try {
      portrait = canvas.toDataURL('image/png');
    } catch (error) {
      Logger.warn('portrait: the header canvas could not be read', error);
      return false;
    }
    if (isBlank(canvas, portrait)) return false;
    if (portrait === this.lastSent) return true;

    this.lastSent = portrait;
    window.falconerGame?.showPortrait(portrait);
    Logger.debug(`portrait: sent (${portrait.length} characters)`);
    return true;
  }
}

/** Not drawn yet: the same as an empty canvas of its size. */
function isBlank(canvas: HTMLCanvasElement, portrait: string): boolean {
  const empty = document.createElement('canvas');
  empty.width = canvas.width;
  empty.height = canvas.height;

  return portrait === empty.toDataURL('image/png');
}
