/** What the Top bar page in Settings can show or hide in every game view's top bar. */
export const TOP_BAR_ITEMS = [
  { id: 'logo', label: 'Huntera logo', description: 'The logo at the left end of the top bar.' },
  {
    id: 'premiumCurrency',
    label: 'Huntera Coins',
    description: 'The premium coin counter and its "+" buy button.',
  },
  { id: 'store', label: 'Store', description: "The game's own Store button." },
  {
    id: 'npcShop',
    label: 'NPC Shop',
    description:
      'Opens the shop on its NPC tab, to buy supplies and sell loot (added by Falconer).',
  },
  {
    id: 'auction',
    label: 'Auction',
    description: 'Opens the shop on its Auction tab (added by Falconer).',
  },
  { id: 'discord', label: 'Discord', description: '"Talk to us on Discord".' },
  { id: 'twitch', label: 'Twitch', description: 'Opens the Twitch player window.' },
  {
    id: 'pictureInPicture',
    label: 'Float',
    description: 'Floats the game window (picture-in-picture).',
  },
  { id: 'referral', label: 'Invite', description: 'Invite friends (referral).' },
  { id: 'ranking', label: 'Ranking', description: 'The highscores.' },
  { id: 'playersOnline', label: 'Players online', description: 'How many players are online.' },
] as const;

export type TopBarItemId = (typeof TOP_BAR_ITEMS)[number]['id'];

/** Whether each item shows. */
export type TopBarSettings = Record<TopBarItemId, boolean>;

/** As Multiview, but Twitch shown: the logo, the coins, Discord and Float hidden. */
export const DEFAULT_TOP_BAR: TopBarSettings = {
  logo: false,
  premiumCurrency: false,
  store: true,
  npcShop: true,
  auction: true,
  discord: false,
  twitch: true,
  pictureInPicture: false,
  referral: true,
  ranking: true,
  playersOnline: true,
};

export function isTopBarSettings(value: unknown): value is TopBarSettings {
  if (typeof value !== 'object' || value === null) return false;

  const record = value as Record<string, unknown>;

  return TOP_BAR_ITEMS.every(({ id }) => typeof record[id] === 'boolean');
}

/** Each item missing or wrong gets its default. */
export function sanitizeTopBarSettings(stored: unknown): TopBarSettings {
  const record = Object(stored) as Record<string, unknown>;
  const settings = { ...DEFAULT_TOP_BAR };
  for (const { id } of TOP_BAR_ITEMS) {
    const isShown = record[id];
    if (typeof isShown === 'boolean') settings[id] = isShown;
  }

  return settings;
}
