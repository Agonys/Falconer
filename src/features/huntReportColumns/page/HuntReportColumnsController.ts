import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { DomObserver } from '@page/dom/DomObserver';
import { Logger } from '@page/Logger';
import type { PageSettings } from '@page/PageSettings';
import { getHuntReportColumnsStyles } from './getHuntReportColumnsStyles';
import { addColumns, COLUMN_CLASS, removeColumns } from './reportColumns';

const REPORT_SELECTOR = 'section.hunt-report-window';
const BODY_SELECTOR = '.hunt-report-body';
const CLOSE_SELECTOR = '.hunt-report-close';
const WIDE_CLASS = 'falconer-report-wide';
const BUTTON_CLASS = 'falconer-report-columns';
/** The header drags the window: these must not reach it from the button. */
const DRAG_EVENTS = ['pointerdown', 'mousedown', 'touchstart'];
const STORAGE_KEY = 'falconer.huntReportColumns';
const STORED_WIDE = '1';
const SCREEN_MARGIN_PX = 8;

/**
 * Settings → Game views → Hunt report columns, as Multiview's HuntReportColumns: a button in the
 * "Last hunt" report's header switches it to three columns. The choice is kept per slot in the
 * page's `localStorage`. See src/features/huntReportColumns/README.md.
 */
export class HuntReportColumnsController extends BaseController {
  readonly name = 'huntReportColumns';

  private isWide = false;

  constructor(
    private readonly settings: PageSettings,
    private readonly domObserver: DomObserver,
  ) {
    super();
  }

  init(): void {
    this.isWide = loadIsWide();
    addStyles(
      getHuntReportColumnsStyles({
        windowSelector: REPORT_SELECTOR,
        wideClass: WIDE_CLASS,
        columnClass: COLUMN_CLASS,
        buttonClass: BUTTON_CLASS,
      }),
    );
    this.settings.onChange(() => this.update());
    // Before the next paint: the game re-renders the whole report.
    this.domObserver.onChangedFrame(() => this.update());
  }

  private update(): void {
    const isOn = this.settings.current.huntReportColumns;

    for (const report of document.querySelectorAll<HTMLElement>(REPORT_SELECTOR)) {
      if (isOn) this.addButton(report);
      else report.querySelector(`.${BUTTON_CLASS}`)?.remove();

      this.render(report, isOn && this.isWide);
    }
  }

  private addButton(report: HTMLElement): void {
    const header = report.querySelector(':scope > header');

    if (!header || header.querySelector(`.${BUTTON_CLASS}`)) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = BUTTON_CLASS;
    button.textContent = '▥';
    for (const type of DRAG_EVENTS) {
      button.addEventListener(type, (event) => event.stopPropagation());
    }
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.toggle(report);
    });
    header.insertBefore(button, header.querySelector(CLOSE_SELECTOR));
  }

  private toggle(report: HTMLElement): void {
    this.isWide = !this.isWide;
    saveIsWide(this.isWide);
    this.render(report, this.isWide);

    if (this.isWide) keepOnScreen(report);
  }

  // Writes only on a change: the observer sees class changes.
  private render(report: HTMLElement, isWide: boolean): void {
    const button = report.querySelector<HTMLElement>(`.${BUTTON_CLASS}`);
    const body = report.querySelector<HTMLElement>(BODY_SELECTOR);

    if (report.classList.contains(WIDE_CLASS) !== isWide) {
      report.classList.toggle(WIDE_CLASS, isWide);
    }
    if (button) labelButton(button, isWide);
    if (!body) return;

    if (isWide) addColumns(body);
    else removeColumns(body);
  }
}

function labelButton(button: HTMLElement, isWide: boolean): void {
  const title = isWide ? 'Single-column layout' : 'Three-column layout';

  if (button.title === title) return;

  button.title = title;
  button.setAttribute('aria-label', title);
  button.setAttribute('aria-pressed', String(isWide));
}

/** A window dragged near the right edge grows past it. */
function keepOnScreen(report: HTMLElement): void {
  requestAnimationFrame(() => {
    const overflow = report.getBoundingClientRect().right - (innerWidth - SCREEN_MARGIN_PX);
    // By the overflow, from where `left` is now: a window never dragged is centred by a transform.
    if (overflow > 0) report.style.left = `${report.offsetLeft - overflow}px`;
  });
}

function loadIsWide(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === STORED_WIDE;
  } catch (error) {
    Logger.warn('hunt report columns: the saved layout could not be read', error);

    return false;
  }
}

function saveIsWide(isWide: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, isWide ? STORED_WIDE : '');
  } catch (error) {
    Logger.warn('hunt report columns: the layout could not be saved', error);
  }
}
