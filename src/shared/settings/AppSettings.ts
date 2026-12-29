import { type BestiarySortSettings, DEFAULT_BESTIARY_SORT } from './bestiarySort';
import { DEFAULT_KEY_BINDINGS, type KeyboardBindings } from './keyboardBindings';
import { DEFAULT_LOOT_COLORS, type LootColorSettings } from './lootColors';
import { DEFAULT_MAP_OVERLAYS, type MapOverlaySettings } from './mapOverlays';
import type { MapZooms } from './mapZooms';
import { DEFAULT_NOTIFICATIONS, type NotificationSettings } from './notificationSettings';
import { DEFAULT_ROUTE_SORT, type RouteSortSettings } from './routeSort';
import { DEFAULT_TOP_BAR, type TopBarSettings } from './topBarItems';

/** Frame-rate limits offered in Settings; 0 leaves the game's own (60). */
export const FRAME_RATE_LIMITS = [0, 30, 20, 15] as const;

export type FrameRateLimit = (typeof FRAME_RATE_LIMITS)[number];

/** The Spell effects slider, in whole percent. */
export const SPELL_EFFECT_OPACITY_MIN = 0;
export const SPELL_EFFECT_OPACITY_MAX = 100;

/** What every game view gets: its page tweaks apply them. */
export interface GameViewSettings {
  /** Damage, healing and experience numbers, spell words and speech over the map. */
  floatingTexts: boolean;
  /** Darkness below ground and in caves, and the light of characters, items and spells. */
  lighting: boolean;
  /** Spell effects and missiles, in whole percent: 0 hides them, 100 is as the game draws them. */
  spellEffectOpacity: number;
  /** Windows the game forgets, and the inventory, open where they were left (window-spots.json). */
  rememberWindowPositions: boolean;
  /** A minimize button, like the game's own, on windows that have none (Chat, Session loot, Party…). */
  minimizeButtons: boolean;
  /** A grip in the market's bottom right corner resizes it; the size is kept per game view. */
  resizableMarket: boolean;
  /** An invite button at the end of every online friend's row in the Friends List. */
  friendInviteButton: boolean;
  /** A button in the game's "Last hunt" report that switches it to three columns. */
  huntReportColumns: boolean;
  /** A hunt's possible loot as Multiview had it: rows toggle Take, Sell | Depot | Guild buttons. */
  huntLootList: boolean;
  /** Line icons instead of the pictures on the game's top-bar buttons. */
  simpleNavIcons: boolean;
  frameRateLimit: FrameRateLimit;
  /** A frames-per-second counter in the corner of every game view. */
  showFrameRate: boolean;
  /** Which buttons and counters the game's top bar shows (Settings → Top bar). */
  topBar: TopBarSettings;
  /** Inventory slots coloured by their item's value (Settings → Loot). */
  lootColors: LootColorSettings;
}

/** The app itself. */
export interface GeneralSettings {
  /** Asks "Close the app?" before the window closes; off from its "Don't ask again". */
  askBeforeClosing: boolean;
  /**
   * Chromium's low-end device mode: smaller image and GPU caches, released sooner. About half the
   * memory with four game views; read once at start, so a change needs a restart.
   */
  lowEndDeviceMode: boolean;
}

/** Settings → Dev mode: for following a problem, in the packaged app too. */
export interface DevModeSettings {
  /** `debug` lines in logs/recent.log; from source they're always kept. */
  debugLog: boolean;
  /** Every game message, both ways, to logs/messages/ (`pnpm message-catalog` reads them). */
  recordMessages: boolean;
}

/** settings.json in the data folder, changed in the Settings window. */
export interface AppSettings {
  general: GeneralSettings;
  /** Minimal mode's Map, "Visibility": what is shown on top of the map. */
  mapOverlays: MapOverlaySettings;
  /** Minimal mode's Map: each character's zoom. */
  mapZooms: MapZooms;
  /** Minimal mode's Route page, its sort menu: the order of the monster table. */
  routeSort: RouteSortSettings;
  /** Minimal mode's Bestiary screen, its sort menu: the order of the monsters. */
  bestiarySort: BestiarySortSettings;
  gameViews: GameViewSettings;
  /** Settings → Notifications: main shows them and the window plays their sounds. */
  notifications: NotificationSettings;
  devMode: DevModeSettings;
  /** Settings → Keyboard: main reads it for the game pages, the window for its own keys. */
  keyboard: KeyboardBindings;
}

/** A first start, or a file that can't be read. */
export const DEFAULT_APP_SETTINGS: AppSettings = {
  general: { askBeforeClosing: true, lowEndDeviceMode: true },
  mapOverlays: DEFAULT_MAP_OVERLAYS,
  mapZooms: {},
  routeSort: DEFAULT_ROUTE_SORT,
  bestiarySort: DEFAULT_BESTIARY_SORT,
  gameViews: {
    floatingTexts: true,
    lighting: true,
    spellEffectOpacity: 100,
    rememberWindowPositions: true,
    minimizeButtons: true,
    resizableMarket: true,
    friendInviteButton: true,
    huntReportColumns: true,
    huntLootList: true,
    simpleNavIcons: false,
    frameRateLimit: 0,
    showFrameRate: false,
    topBar: DEFAULT_TOP_BAR,
    lootColors: DEFAULT_LOOT_COLORS,
  },
  notifications: DEFAULT_NOTIFICATIONS,
  devMode: { debugLog: false, recordMessages: false },
  keyboard: DEFAULT_KEY_BINDINGS,
};

export function isSpellEffectOpacity(value: unknown): value is number {
  return (
    Number.isInteger(value) &&
    (value as number) >= SPELL_EFFECT_OPACITY_MIN &&
    (value as number) <= SPELL_EFFECT_OPACITY_MAX
  );
}

export function isFrameRateLimit(value: unknown): value is FrameRateLimit {
  return FRAME_RATE_LIMITS.some((limit) => limit === value);
}
