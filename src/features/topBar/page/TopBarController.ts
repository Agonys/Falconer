import { BaseController } from '@page/BaseController';
import { addStyles } from '@page/dom/addStyles';
import type { DomObserver } from '@page/dom/DomObserver';
import type { GameStateHook, TradeTab } from '@page/game/GameStateHook';
import type { PageSettings } from '@page/PageSettings';
import { TOP_BAR_ITEMS } from '@shared/settings/topBarItems';
import { getHiddenClass, getTopBarStyles, TRADE_READY_CLASS } from './getTopBarStyles';
import { AUCTION_BUTTON_ID, NPC_SHOP_BUTTON_ID } from './topBarSelectors';

const STORE_BUTTON_ID = 'nav-store';
const GLOW_CLASS = 'nav-glow';

interface TradeButton {
  id: string;
  label: string;
  tab: TradeTab;
}

/** After the Store button, in this order. */
const TRADE_BUTTONS: TradeButton[] = [
  { id: NPC_SHOP_BUTTON_ID, label: 'NPC Shop', tab: 'npc' },
  { id: AUCTION_BUTTON_ID, label: 'Auction', tab: 'auction' },
];

/**
 * The top bar: hides what Settings → Top bar turns off, and adds NPC Shop and Auction buttons
 * after the Store. Each opens the shop on its tab with the game's own `selectTradeTab`: one click,
 * at most one message (Multiview clicked the Store first, which sent two). See
 * docs/page-tweaks.md, "Top bar".
 */
export class TopBarController extends BaseController {
  readonly name = 'topBar';

  constructor(
    private readonly settings: PageSettings,
    private readonly domObserver: DomObserver,
    private readonly gameState: GameStateHook,
  ) {
    super();
  }

  init(): void {
    addStyles(getTopBarStyles());
    this.settings.onChange(({ topBar }) => {
      for (const { id } of TOP_BAR_ITEMS) {
        document.documentElement.classList.toggle(getHiddenClass(id), !topBar[id]);
      }
    });
    this.domObserver.onChangedFrame(() => this.render());
    this.render();
  }

  private render(): void {
    const isReady = this.gameState.instance !== null;
    if (document.documentElement.classList.contains(TRADE_READY_CLASS) !== isReady)
      document.documentElement.classList.toggle(TRADE_READY_CLASS, isReady);

    let previous = document.getElementById(STORE_BUTTON_ID);
    if (!previous) return;

    for (const button of TRADE_BUTTONS) {
      if (previous.nextElementSibling?.id !== button.id) {
        document.getElementById(button.id)?.remove();
        previous.after(this.createButton(previous, button));
      }
      previous = previous.nextElementSibling as HTMLElement;
    }
  }

  /** A copy of the Store button keeps the game's look and scoped styles, not its listeners. */
  private createButton(storeButton: Element, { id, label, tab }: TradeButton): HTMLElement {
    const store = document.getElementById(STORE_BUTTON_ID) ?? storeButton;
    const button = store.cloneNode(true) as HTMLElement;
    button.id = id;
    button.classList.remove(GLOW_CLASS);
    button.querySelector('.nav-chase')?.remove();
    const labelElement = button.querySelector('.nav-label');
    if (labelElement) labelElement.textContent = label;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.gameState.instance?.selectTradeTab(tab);
    });

    return button;
  }
}
