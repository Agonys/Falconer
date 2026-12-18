import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { DomObserver } from '@page/dom/DomObserver';
import type { GameStateHook } from '@page/game/GameStateHook';
import { Logger } from '@page/Logger';
import type { PageSettings } from '@page/PageSettings';

const BUTTON_CLASS = 'falconer-invite';
/** The ignored tab's rows and offline friends have no `online` class. */
const ROW_SELECTOR = 'section.friends-window .friends-entry';
const ONLINE_CLASS = 'online';
const NAME_SELECTOR = '.friends-name';
const LABEL = 'Invite to party';
/** The row's own gestures (double click: message; a tap on phones: menu) stay off the button. */
const ROW_EVENTS = ['click', 'dblclick'] as const;

/**
 * Settings → Game views → Friend invite button: a button at the end of every online friend's row
 * that does what the row's right-click → "Invite to party" does, by calling the game's own
 * `partyInviteByName`: one click, one message. See src/features/friendInvite/README.md.
 */
export class FriendInviteController extends BaseController {
  readonly name = 'friendInvite';

  private isMissingLogged = false;

  constructor(
    private readonly settings: PageSettings,
    private readonly domObserver: DomObserver,
    private readonly gameState: GameStateHook,
  ) {
    super();
  }

  init(): void {
    addStyles(`
      .${BUTTON_CLASS} {
        flex: 0 0 auto; width: 20px; height: 18px; padding: 0; cursor: pointer;
        border: 1px solid rgba(158, 206, 106, 0.5); border-radius: 4px;
        background: transparent; color: rgb(158, 206, 106); font: 700 14px/1 sans-serif;
      }
      .${BUTTON_CLASS}:hover { background: rgba(158, 206, 106, 0.18); }
    `);
    this.settings.onChange(() => this.update());
    this.domObserver.onChangedFrame(() => this.update());
  }

  private update(): void {
    const isShown = this.settings.current.friendInviteButton && this.canInvite();

    for (const row of document.querySelectorAll<HTMLElement>(ROW_SELECTOR)) {
      const button = row.querySelector<HTMLElement>(`:scope > .${BUTTON_CLASS}`);

      if (!isShown || !row.classList.contains(ONLINE_CLASS)) {
        button?.remove();
        continue;
      }

      // Writes only on a change: the observer sees these.
      if (button) continue;

      const name = readName(row);
      if (name) row.append(this.createButton(name));
    }
  }

  private canInvite(): boolean {
    const state = this.gameState.instance;
    if (!state) return false;
    if (typeof state.partyInviteByName === 'function') return true;

    if (!this.isMissingLogged) Logger.warn('the game has no partyInviteByName: no invite buttons');
    this.isMissingLogged = true;
    return false;
  }

  private createButton(name: string): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = BUTTON_CLASS;
    button.textContent = '+';
    button.title = LABEL;
    button.setAttribute('aria-label', `${LABEL}: ${name}`);
    for (const eventName of ROW_EVENTS) {
      button.addEventListener(eventName, (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
    }
    button.addEventListener('click', () => this.gameState.instance?.partyInviteByName?.(name));

    return button;
  }
}

/** The name is the text before the class initials' tag. */
function readName(row: HTMLElement): string {
  return row.querySelector(NAME_SELECTOR)?.firstChild?.textContent?.trim() ?? '';
}
