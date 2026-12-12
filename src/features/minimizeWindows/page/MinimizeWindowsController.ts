import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { DomObserver } from '@page/dom/DomObserver';
import type { PageLog } from '@page/log';
import type { PageSettings } from '@page/PageSettings';
import { getMinimizeStyles } from './getMinimizeStyles';
import {
  MINIMIZABLE_WINDOWS,
  type MinimizableWindow,
  parseMinimizedWindows,
} from './minimizedWindows';

const MINIMIZED_CLASS = 'falconer-minimized';
const BUTTON_CLASS = 'falconer-minimize';
const STORAGE_KEY = 'falconer:minimized-windows';
/** The game's own minimize buttons (Hunt Analyzer, Friends) show these. */
const MINIMIZE_TEXT = '−';
const EXPAND_TEXT = '❐';
/** The header drags the window: a press on the button must not reach it. */
const DRAG_EVENTS = ['pointerdown', 'mousedown', 'touchstart'] as const;

/**
 * A minimize button, like the game's own, on windows that have none: the window folds to its
 * header. Kept per slot in the page's `localStorage`. See docs/page-tweaks.md, "Minimize buttons".
 */
export class MinimizeWindowsController extends BaseController {
  readonly name = 'minimizeWindows';

  private minimized = new Set<MinimizableWindow>();

  constructor(
    private readonly settings: PageSettings,
    private readonly domObserver: DomObserver,
    private readonly log: PageLog,
  ) {
    super();
  }

  init(): void {
    this.minimized = parseMinimizedWindows(this.readStorage());
    addStyles(getMinimizeStyles(MINIMIZED_CLASS, BUTTON_CLASS));
    this.domObserver.onChangedFrame(() => this.update());
    this.settings.onChange(() => this.update());
  }

  private *windows(): Generator<[HTMLElement, MinimizableWindow]> {
    for (const name of MINIMIZABLE_WINDOWS) {
      for (const element of document.querySelectorAll<HTMLElement>(`section.${name}`)) {
        yield [element, name];
      }
    }
  }

  private update(): void {
    const isEnabled = this.settings.current.minimizeButtons;

    for (const [element, name] of this.windows()) {
      const header = element.querySelector<HTMLElement>(':scope > header');
      if (!header) continue;

      let button = header.querySelector<HTMLButtonElement>(`.${BUTTON_CLASS}`);

      if (!isEnabled) {
        button?.remove();
        element.classList.remove(MINIMIZED_CLASS);
        continue;
      }

      if (!button) button = this.addButton(header, name);
      this.render(element, button, this.minimized.has(name));
    }
  }

  private addButton(header: HTMLElement, name: MinimizableWindow): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = BUTTON_CLASS;
    for (const eventName of DRAG_EVENTS) {
      button.addEventListener(eventName, (event) => event.stopPropagation());
    }
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.toggle(name);
    });

    // As in Multiview: a double click on the header, off its buttons, does the same.
    header.addEventListener('dblclick', (event) => {
      const target = event.target;
      if (button.isConnected && target instanceof Element && !target.closest('button')) {
        this.toggle(name);
      }
    });

    const actions = header.querySelector('.window-actions');
    if (actions) actions.prepend(button);
    else header.append(button);

    return button;
  }

  private toggle(name: MinimizableWindow): void {
    if (this.minimized.has(name)) this.minimized.delete(name);
    else this.minimized.add(name);

    this.writeStorage();
    this.update();
  }

  private render(element: HTMLElement, button: HTMLButtonElement, isMinimized: boolean): void {
    // Writes only on a change: the observer sees class and text changes.
    if (element.classList.contains(MINIMIZED_CLASS) !== isMinimized) {
      element.classList.toggle(MINIMIZED_CLASS, isMinimized);
    }

    const text = isMinimized ? EXPAND_TEXT : MINIMIZE_TEXT;
    if (button.textContent === text) return;

    const label = isMinimized ? 'Expand' : 'Minimize';
    button.textContent = text;
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  private readStorage(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      this.log.warn('minimized windows not read', error);
      return null;
    }
  }

  private writeStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.minimized]));
    } catch (error) {
      this.log.warn('minimized windows not saved', error);
    }
  }
}
