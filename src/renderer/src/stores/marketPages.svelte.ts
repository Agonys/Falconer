import type { MarketAction } from '@shared/views/Market';
import {
  type AuctionSelection,
  DEFAULT_MARKET_SPOT,
  type ListingTab,
  type MarketSpot,
  type MarketTab,
  type TradeSide,
} from '@shared/workspace/MarketSpots';
import { marketRequests } from './marketRequests.svelte';
import { ownViews } from './ownViews.svelte';
import { workspace } from './workspace.svelte';

export type AuctionSort = 'name' | 'level';
/** Which items the list holds: all, the character's own, or its favorites. */
export type ShownItems = 'all' | 'owned' | 'favorites';

/** The spot (kept between starts), and what lasts only while the app runs. */
export interface MarketPage extends MarketSpot {
  search: string;
  /** null: all of them. */
  category: number | null;
  shownItems: ShownItems;
  /** Only what someone sells, or buys; null: offers or not. */
  offerSide: TradeSide | null;
  sort: AuctionSort;
  traderSearch: string;
  /** A trader category's key, for both traders' lists; empty: all of them. */
  traderCategory: string;
}

/** One click, one message: the screen itself asks for what else it lacks. */
const LISTING_ACTIONS: Record<ListingTab, MarketAction> = {
  offers: { type: 'open-auction' },
  mine: { type: 'my-offers' },
  history: { type: 'history' },
};

/** What the offers open on until the character has picked an item. */
const COINS: AuctionSelection = { itemId: null, tier: 0 };

function createPage(spot: MarketSpot): MarketPage {
  return {
    ...spot,
    selected: spot.selected ?? COINS,
    search: '',
    category: null,
    shownItems: 'all',
    offerSide: null,
    sort: 'name',
    traderSearch: '',
    traderCategory: '',
  };
}

/** Where each character's Market screen is. */
class MarketPages {
  private pages = $state<Record<string, MarketPage>>({});

  /** The screen starts anew, on the spot it was left on. */
  reset(characterId: string): void {
    delete this.pages[characterId];
  }

  /** The character's page: ensured once by the screen, then read. */
  ensure(characterId: string): MarketPage {
    this.pages[characterId] ??= createPage(
      workspace.marketSpots[characterId] ?? DEFAULT_MARKET_SPOT,
    );

    return this.pages[characterId];
  }

  /**
   * The player's click on "NPC & Valuables" or "Auction": one message. "Auction" clicked while
   * on its offers asks for the list anew.
   */
  chooseTab(characterId: string, slotId: string, tab: MarketTab): void {
    const page = this.ensure(characterId);
    const isListAskedAnew = tab === 'auction' && page.tab === tab && page.listingTab === 'offers';
    page.tab = tab;
    this.keep(characterId);
    if (isListAskedAnew) marketRequests.send(slotId, LISTING_ACTIONS.offers);
    else this.load(characterId, slotId);
  }

  /** The player's click on Offers, My listings or History: one message. */
  chooseListing(characterId: string, slotId: string, listingTab: ListingTab): void {
    this.ensure(characterId).listingTab = listingTab;
    this.keep(characterId);
    this.load(characterId, slotId);
  }

  chooseSide(characterId: string, side: TradeSide): void {
    this.ensure(characterId).side = side;
    this.keep(characterId);
  }

  /** The player's click on an item: its offers are asked for. */
  select(characterId: string, slotId: string, selected: AuctionSelection): void {
    this.ensure(characterId).selected = selected;
    this.keep(characterId);
    marketRequests.send(slotId, { type: 'browse', itemId: selected.itemId });
  }

  /** The player's click on the star: in or out of the character's favorites. Sends nothing. */
  toggleFavorite(characterId: string, itemId: number | null): void {
    const favorites = workspace.marketFavorites[characterId] ?? [];
    const changed = favorites.includes(itemId)
      ? favorites.filter((favorite) => favorite !== itemId)
      : [...favorites, itemId];
    workspace.marketFavorites = { ...workspace.marketFavorites, [characterId]: changed };
  }

  /** The offers of one item, filters off, for a link from elsewhere. Sends nothing. */
  showItem(characterId: string, itemId: number): void {
    const page = this.ensure(characterId);
    Object.assign(page, { tab: 'auction', listingTab: 'offers', selected: { itemId, tier: 0 } });
    Object.assign(page, { search: '', category: null, shownItems: 'all', offerSide: null });
    this.keep(characterId);
  }

  /** Both traders, searched for one item, for a link from elsewhere. Sends nothing. */
  showTraders(characterId: string, traderSearch: string): void {
    const page = this.ensure(characterId);
    Object.assign(page, { tab: 'traders', side: 'buy', traderSearch, traderCategory: '' });
    this.keep(characterId);
  }

  /** Back to the list, in a narrow pane. */
  deselect(characterId: string): void {
    this.ensure(characterId).selected = null;
    this.keep(characterId);
  }

  /**
   * The click that opens the screen, or on a tab: asks for the shown tab, anew too. What a
   * screen that appears by itself lacks, it asks for itself (`listMissingMarketActions`).
   *
   * On the offers with an item picked: its offers, if the list is here already; else the list,
   * as the offers without it couldn't be shown.
   */
  load(characterId: string, slotId: string): void {
    const page = this.ensure(characterId);
    if (page.tab === 'traders') {
      marketRequests.send(slotId, { type: 'open-shop' });
      return;
    }

    const isListHere = Boolean(ownViews.get(slotId, 'market')?.summary);
    if (page.listingTab === 'offers' && page.selected && isListHere) {
      marketRequests.send(slotId, { type: 'browse', itemId: page.selected.itemId });
      return;
    }

    marketRequests.send(slotId, LISTING_ACTIONS[page.listingTab]);
  }

  private keep(characterId: string): void {
    const { tab, listingTab, side, selected } = this.pages[characterId];
    workspace.marketSpots = {
      ...workspace.marketSpots,
      [characterId]: {
        tab,
        listingTab,
        side,
        selected: selected && { itemId: selected.itemId, tier: selected.tier },
      },
    };
  }
}

export const marketPages = new MarketPages();
