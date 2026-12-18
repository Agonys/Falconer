import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { DomObserver } from '@page/dom/DomObserver';
import type { PageSettings } from '@page/PageSettings';
import { getHuntLootListStyles } from './getHuntLootListStyles';

const LIST_SELECTOR = '.hunt-loot';
const ROW_SELECTOR = '.hunt-loot-entry';
const SELECT_SELECTOR = 'select.hunt-loot-dispatch';
const TAKE_CHECKBOX_SELECTOR = '.hunt-loot-auto';
/** Clicks that already do their own thing: the dispatch cell, and the Take label (its checkbox). */
const OWN_CLICKS_SELECTOR = '.hunt-loot-sell-cell, label.hunt-loot-take';
/**
 * On <html>, not on the list: the game redraws the whole list after a change, and rows styled only
 * a frame later fade their edge in again.
 */
const ROOT_CLASS = 'falconer-hunt-loot';
const ROW_MARK = 'falconerRow';
const SEGMENTS_CLASS = 'falconer-dispatch-segments';
const ACTIVE_CLASS = 'active';
const MARKED_CLASS = 'marked';
const NO_ROUTE = '';
/** The game sets the checkboxes and selects in place (presets, imports), without a DOM change. */
const SYNC_MS = 500;

/**
 * Settings → Loot → Simpler loot list, as Multiview's HuntLootList: in a hunt's possible loot the
 * whole row toggles Take, the rarity sits under the name, and Sell | Depot | Guild buttons drive
 * the dispatch dropdown. The game's checkbox and select stay, hidden, as the source of truth. See
 * src/features/huntLoot/README.md.
 */
export class HuntLootListController extends BaseController {
  readonly name = 'huntLootList';

  constructor(
    private readonly settings: PageSettings,
    private readonly domObserver: DomObserver,
  ) {
    super();
  }

  init(): void {
    addStyles(
      getHuntLootListStyles({
        listSelector: `html.${ROOT_CLASS} ${LIST_SELECTOR}`,
        rowSelector: `html.${ROOT_CLASS} ${LIST_SELECTOR} ${ROW_SELECTOR}`,
        segmentsClass: SEGMENTS_CLASS,
      }),
    );
    this.settings.onChange(() => this.update());
    this.domObserver.onChangedFrame(() => this.update());
    setInterval(() => this.update(), SYNC_MS);
  }

  private update(): void {
    const isOn = this.settings.current.huntLootList;
    document.documentElement.classList.toggle(ROOT_CLASS, isOn);

    for (const list of document.querySelectorAll<HTMLElement>(LIST_SELECTOR)) {
      if (isOn) enhance(list);
      else restore(list);
    }
  }
}

// Writes only on a change: the observer sees class and attribute changes.
function enhance(list: HTMLElement): void {
  for (const row of list.querySelectorAll<HTMLElement>(ROW_SELECTOR)) {
    if (row.dataset[ROW_MARK]) continue;

    row.dataset[ROW_MARK] = '1';
    row.addEventListener('click', (event) => {
      if (!document.documentElement.classList.contains(ROOT_CLASS)) return;
      if (event.target instanceof Element && event.target.closest(OWN_CLICKS_SELECTOR)) return;

      row.querySelector<HTMLElement>(TAKE_CHECKBOX_SELECTOR)?.click();
    });
  }

  for (const select of list.querySelectorAll<HTMLSelectElement>(SELECT_SELECTOR)) {
    syncSegments(select, findSegments(select) ?? addSegments(select));
  }
}

function restore(list: HTMLElement): void {
  for (const segments of list.querySelectorAll(`.${SEGMENTS_CLASS}`)) segments.remove();
}

function findSegments(select: HTMLSelectElement): HTMLElement | null {
  const next = select.nextElementSibling;

  return next instanceof HTMLElement && next.classList.contains(SEGMENTS_CLASS) ? next : null;
}

/** A button per route the select offers, in its order, named as its options. */
function addSegments(select: HTMLSelectElement): HTMLElement {
  const segments = document.createElement('span');
  segments.className = SEGMENTS_CLASS;
  segments.setAttribute('role', 'group');
  segments.setAttribute('aria-label', select.getAttribute('aria-label') ?? 'Dispatch');

  for (const option of select.options) {
    if (option.value === NO_ROUTE) continue;

    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.route = option.value;
    button.textContent = option.textContent;
    button.addEventListener('click', (event) => {
      // The cell is a <label>: the click must not reach the select or the row.
      event.preventDefault();
      event.stopPropagation();
      if (!button.disabled) chooseRoute(select, option.value);
    });
    segments.append(button);
  }

  select.after(segments);

  return segments;
}

/** As choosing in the dropdown: the chosen route again goes back to "Don't dispatch". */
function chooseRoute(select: HTMLSelectElement, route: string): void {
  select.value = select.value === route ? NO_ROUTE : route;
  select.parentElement?.classList.toggle(MARKED_CLASS, select.value !== NO_ROUTE);
  select.dispatchEvent(new Event('change', { bubbles: true }));

  const segments = findSegments(select);
  if (segments) syncSegments(select, segments);
}

function syncSegments(select: HTMLSelectElement, segments: HTMLElement): void {
  for (const button of segments.querySelectorAll<HTMLButtonElement>('button')) {
    const route = button.dataset.route ?? NO_ROUTE;
    const option = [...select.options].find(({ value }) => value === route);
    const isActive = select.value === route;
    const isDisabled = !option || option.disabled;
    const pressed = String(isActive);
    const title = option?.title ?? '';

    if (button.classList.contains(ACTIVE_CLASS) !== isActive) {
      button.classList.toggle(ACTIVE_CLASS, isActive);
    }
    if (button.getAttribute('aria-pressed') !== pressed) {
      button.setAttribute('aria-pressed', pressed);
    }
    if (button.disabled !== isDisabled) button.disabled = isDisabled;
    if (button.title !== title) button.title = title;
  }
}
