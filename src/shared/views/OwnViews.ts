import type { ActionBarView, Cooldowns } from './ActionBar';
import type { CharacterSheet } from './CharacterSheet';
import type { DailyRewardChoice } from './DailyReward';
import type { GuildView } from './Guild';
import type { HuntEntryView } from './HuntEntry';
import type { HuntingView } from './Hunting';
import type { HuntRouteView } from './HuntRoute';
import type { HuntSummary } from './HuntSummary';
import type { ImbuingView } from './Imbuing';
import type { MarketCatalogView, MarketView, TradersView } from './Market';
import type { PreyView } from './Prey';
import type { SocialView } from './Social';

/** What the window is told of one character, by name; each is null before it's known. */
export interface OwnViews {
  /** The daily reward to pick from; null once claimed. */
  dailyReward: DailyRewardChoice[];
  /** The prey and gold, for the Prey screen. */
  prey: PreyView;
  /** The action bar, for the skill window. */
  actionBar: ActionBarView;
  /** What is cooling down, for the Map's skill dock. */
  cooldowns: Cooldowns;
  /** The combat settings and regeneration, for the Map's panels beside the skill dock. */
  hunting: HuntingView;
  /** Friends, ignored names and the party, for the Social screen. */
  social: SocialView;
  /** The auction house, for the Market screen. */
  market: MarketView;
  /** Every item the market trades; big and seldom new. */
  marketCatalog: MarketCatalogView;
  /** The NPC shop and the Valuables trader, for the Market screen. */
  traders: TradersView;
  /** The imbuement shrine, for the Character screen's window. */
  imbuing: ImbuingView;
  /** The guild, for the Guild screen. */
  guild: GuildView;
  /** The outfit and inventory, for the Character screen. */
  sheet: CharacterSheet;
  /** The hunt about to start and its questions. */
  huntEntry: HuntEntryView;
  /** The character's favourite hunts. */
  huntFavorites: string[];
  /** The character's hunt route, for Adventures' Route page. */
  huntRoute: HuntRouteView;
  /** The hunt catalog, for the Hunt screen: kept once the socket closed. */
  huntCatalog: HuntSummary[];
}

export type OwnViewName = keyof OwnViews;

/** A view of a slot changed; null once its socket closed or a newer connection took the slot. */
export type OwnViewEvent = {
  [Name in OwnViewName]: { slotId: string; name: Name; view: OwnViews[Name] | null };
}[OwnViewName];
