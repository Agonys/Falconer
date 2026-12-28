import type { OwnViewName } from './OwnViews';

/** Every view's name, checked complete by the type. */
export const OWN_VIEW_NAMES: Record<OwnViewName, true> = {
  dailyReward: true,
  prey: true,
  actionBar: true,
  cooldowns: true,
  hunting: true,
  social: true,
  market: true,
  marketCatalog: true,
  traders: true,
  guild: true,
  imbuing: true,
  sheet: true,
  huntEntry: true,
  huntFavorites: true,
  huntRoute: true,
  huntCatalog: true,
};

export function isOwnViewName(name: unknown): name is OwnViewName {
  return typeof name === 'string' && Object.hasOwn(OWN_VIEW_NAMES, name);
}
