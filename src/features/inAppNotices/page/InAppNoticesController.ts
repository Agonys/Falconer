import { BaseController } from '@page/BaseController';
import type { PageZoom } from '@page/PageZoom';
import type { PageNotice } from '@shared/notifications/inAppNotifications';

const HOST_ID = 'falconer-notices';
/** Kept to the host: the game's own handlers must not take a click on a card as theirs. */
const CARD_EVENTS = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click'];

/** The window's card (`NoticeCard.svelte`, `app.css`), in plain CSS inside a shadow root. */
const STYLES = `
  :host { position: fixed; top: 8px; right: 8px; z-index: 2147483647; width: 320px;
    display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
  button { pointer-events: auto; cursor: pointer; display: flex; flex-direction: column; gap: 8px;
    padding: 12px; text-align: left; border: 1px solid #353c47; border-radius: 8px;
    background: #13161b; color: #e6e8eb; font: 14px/normal system-ui, sans-serif;
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3); }
  button:hover { border-color: #38bdf8; }
  header { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  strong { font-weight: 600; }
  .who { display: flex; gap: 8px; min-width: 0; font-size: 12px; color: #8a929e; }
  .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  time { flex: none; font-variant-numeric: tabular-nums; }
`;

function createElement(tag: string, className: string, text = ''): HTMLElement {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;

  return element;
}

/**
 * The app's in-app notification cards in the game page, at its top right. The window decides which
 * are there and for how long; a click on one only tells it so.
 */
export class InAppNoticesController extends BaseController {
  readonly name = 'inAppNotices';

  private host: HTMLElement | null = null;

  private notices: PageNotice[] = [];

  constructor(
    private readonly zoom: PageZoom,
    private readonly dismiss: (id: number) => void,
  ) {
    super();
  }

  init(): void {
    this.zoom.onChange(() => this.applyZoom());
  }

  /** In place of the cards there; none takes them off the page. */
  show(notices: PageNotice[]): void {
    this.notices = notices;
    if (notices.length === 0) {
      this.host?.remove();
      this.host = null;
      return;
    }

    const shadow = this.getHost().shadowRoot;
    const style = document.createElement('style');
    style.textContent = STYLES;
    shadow?.replaceChildren(style, ...this.notices.map((notice) => this.createCard(notice)));
  }

  private getHost(): HTMLElement {
    if (this.host?.isConnected) return this.host;

    const host = document.createElement('div');
    host.id = HOST_ID;
    host.setAttribute('role', 'status');
    host.attachShadow({ mode: 'open' });
    for (const type of CARD_EVENTS) {
      host.addEventListener(type, (event) => event.stopPropagation());
    }
    document.documentElement.append(host);
    this.host = host;
    this.applyZoom();

    return host;
  }

  /** A tile's page is zoomed out; the cards keep the size the window's own have. */
  private applyZoom(): void {
    if (this.host) this.host.style.zoom = String(1 / this.zoom.current);
  }

  private createCard({ id, title, characterName, time, text }: PageNotice): HTMLElement {
    const card = createElement('button', 'card');
    card.setAttribute('type', 'button');
    card.addEventListener('click', () => this.dismiss(id));

    const who = createElement('span', 'who');
    who.append(createElement('span', 'name', characterName), createElement('time', '', time));
    const header = createElement('header', '');
    header.append(createElement('strong', '', title), who);
    card.append(header, createElement('span', 'text', text));

    return card;
  }
}
