import type {
  MarketAction,
  MarketCatalogView,
  MarketView,
  TradersView,
} from '@shared/views/Market';

export interface MarketAnswers {
  market: MarketView | null;
  catalog: MarketCatalogView | null;
  traders: TradersView | null;
}

/** Whether what the request asks for is here. */
export function isMarketAnswered(action: MarketAction, answers: MarketAnswers): boolean {
  const { market, catalog, traders } = answers;
  switch (action.type) {
    case 'open-shop':
      return Boolean(traders?.shopOffers);
    case 'open-valuables':
      return Boolean(traders?.valuables);
    case 'open-auction':
      return Boolean(market?.summary && catalog);
    case 'browse':
      return market?.book !== undefined && market.book?.itemId === action.itemId;
    case 'my-offers':
      return Boolean(market?.ownOffers);
    case 'history':
      return Boolean(market?.history);
  }
}
