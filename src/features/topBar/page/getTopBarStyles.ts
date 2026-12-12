import { TOP_BAR_ITEMS, type TopBarItemId } from '@shared/settings/topBarItems';
import { AUCTION_BUTTON_ID, NPC_SHOP_BUTTON_ID, TOP_BAR_SELECTORS } from './topBarSelectors';

/** On `<html>` while an item is hidden. */
export function getHiddenClass(id: TopBarItemId): string {
  return `falconer-hide-${id}`;
}

/** On `<html>` once the game's state is known: our buttons need it to open the shop. */
export const TRADE_READY_CLASS = 'falconer-trade-ready';

export function getTopBarStyles(): string {
  const hideRules = TOP_BAR_ITEMS.map(
    ({ id }) => `html.${getHiddenClass(id)} ${TOP_BAR_SELECTORS[id]} { display: none !important; }`,
  );

  return `
    ${hideRules.join('\n')}
    html:not(.${TRADE_READY_CLASS}) #${NPC_SHOP_BUTTON_ID},
    html:not(.${TRADE_READY_CLASS}) #${AUCTION_BUTTON_ID} { display: none !important; }
    /* Copies of the Store button: without its glow, told apart by colour. */
    #${NPC_SHOP_BUTTON_ID}, #${AUCTION_BUTTON_ID} { animation: none !important; box-shadow: none !important; }
    #${NPC_SHOP_BUTTON_ID} .nav-glyph-art { filter: hue-rotate(90deg) saturate(1.1); }
    #${AUCTION_BUTTON_ID} .nav-glyph-art { filter: hue-rotate(160deg) saturate(1.2); }
  `;
}
