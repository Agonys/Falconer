import type { ChangelogRelease } from '@shared/changelog/ChangelogRelease';
import type { LootCodeEntry } from '@shared/lootCode/LootCodeEntry';
import type { PageNotice } from '@shared/notifications/inAppNotifications';
import type { ExitAnswer, OverlayState, PaneSwap } from '@shared/overlay/OverlayState';
import type { AppSettings } from '@shared/settings/AppSettings';
import type { BestiarySortSettings } from '@shared/settings/bestiarySort';
import type { KeyboardBindings } from '@shared/settings/keyboardBindings';
import type { LootColorSettings } from '@shared/settings/lootColors';
import type { MapOverlaySettings } from '@shared/settings/mapOverlays';
import type { MapZoom, MapZooms } from '@shared/settings/mapZooms';
import type { NotificationEventId, SoundChoice } from '@shared/settings/notificationSettings';
import type { RestartSettings } from '@shared/settings/restartSettings';
import type { RouteSortSettings } from '@shared/settings/routeSort';
import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
import type { AccountChestAction } from '@shared/views/AccountChestAction';
import type {
  ActionBarEdit,
  ActionBarOrder,
  ActionCatalog,
  ActionChange,
  ActionSetClick,
  SavedAction,
} from '@shared/views/ActionBar';
import type { CyclopediaAnswer } from '@shared/views/Cyclopedia';
import type { BossNoticeAnswer, BossRoomAction } from '@shared/views/DailyBosses';
import type { DispatchDestination, SellRules } from '@shared/views/DispatchLoot';
import type { DropHistory } from '@shared/views/DropHistory';
import type { GameViewPlacement } from '@shared/views/GameViewPlacement';
import type { GuildAction } from '@shared/views/Guild';
import type { HuntAction, HuntEntryAnswer } from '@shared/views/HuntEntry';
import type { BattleClick } from '@shared/views/Hunting';
import type { HuntKillRates } from '@shared/views/HuntKillRates';
import type { HuntRouteAction } from '@shared/views/HuntRoute';
import type { HuntSummary } from '@shared/views/HuntSummary';
import type { ImbuingAction } from '@shared/views/Imbuing';
import type { ItemClickRequest } from '@shared/views/ItemClick';
import type { LootSetup } from '@shared/views/LootSetup';
import type { MarketAction, OfferDraft, OfferTake, TraderTrade } from '@shared/views/Market';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import type { OwnViewName, OwnViews } from '@shared/views/OwnViews';
import type { ReferralsView } from '@shared/views/Referrals';
import type { SlotMap } from '@shared/views/SlotMap';
import type { SocialAction } from '@shared/views/Social';
import type { TwitchPlayerState } from '@shared/views/TwitchPlayerState';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';

/**
 * Requests the windows send and the main process answers, by channel name. A channel added here
 * must get a handler in main/ipc (`update:*` in the update window's, the rest in the app
 * window's), or the build fails.
 */
export interface InvokeChannels {
  /** Checks the bridge: main answers at once with the time it got the request. */
  'app:ping': {
    request: { sentAtMs: number };
    response: { sentAtMs: number; answeredAtMs: number };
  };

  /** The remembered layout and rail, asked once before the window first draws. */
  'workspace:load': { request: null; response: WorkspacePreferences };

  /** Remembers them; sent whenever one of them changes. */
  'workspace:save': { request: WorkspacePreferences; response: undefined };

  /** Where each slot's game view goes; sent whenever a pane moves, resizes or changes. */
  'game-views:place': { request: GameViewPlacement[]; response: undefined };

  /** The focused pane changed in the window: its game page, if it shows one, takes the keyboard. */
  'game-views:focus': { request: { slotId: string }; response: undefined };

  /** Ctrl+R: the slot's game page loads again. */
  'game-views:reload': { request: { slotId: string }; response: undefined };

  /**
   * The slot's character switched to minimal mode, or Reconnect: our own socket for it, with a
   * ticket from the slot's page. Its states come as `game-views:own-status`.
   */
  'game-views:own-connect': {
    request: { slotId: string; characterName: string };
    response: undefined;
  };

  /** Back to regular mode: our socket stays until the slot's page enters the game again. */
  'game-views:own-hand-back': { request: { slotId: string }; response: undefined };

  /**
   * The character screen's "Log out": at most one `logout` on our socket, which then closes.
   * False when the socket isn't in the game, and nothing was sent.
   */
  'game-views:own-logout': {
    request: { slotId: string; keepHunting: boolean; keepTraining: boolean };
    response: boolean;
  };

  /**
   * Minimal mode's Twitch player turned off by the player (closed, the stamina bonus stops) or on
   * again, from the Character screen's Twitch button or switch. Comes back in `game-views:own-status` (`isTwitchClosed`).
   */
  'game-views:own-twitch': { request: { slotId: string; isClosed: boolean }; response: undefined };

  /** Every slot's own connection, when the window loads. */
  'game-views:own-statuses': { request: null; response: OwnConnectionStatus[] };
  /** A window that loaded again: every slot's account, character and portrait are sent anew. */
  'game-views:replay-slots': { request: null; response: undefined };

  /** Minimal mode's open Twitch players; changes come as `twitch-player:state-changed`. */
  'twitch-player:states': { request: null; response: TwitchPlayerState[] };

  /** The game's flavour text for items, from the library's copy of its data; some have none. */
  'library:item-descriptions': { request: { ids: number[] }; response: Record<number, string> };

  /**
   * The game's names for items (potions, runes), from the library's copy of its data. The
   * pictures themselves come as `falconer-icon://` URLs (docs/library.md).
   */
  'library:item-names': { request: { ids: number[] }; response: Record<number, string> };

  /** The slot's map as it is now, for a Map screen that opens; changes come as events. */
  'game-views:map': { request: { slotId: string }; response: SlotMap };

  /**
   * A view of the slot's character as last told (`OwnViews`), for a screen that opens or a window
   * that loads again; null before it came, or without our socket.
   */
  'game-views:read-own-view': {
    request: { slotId: string; name: OwnViewName };
    response: OwnViews[OwnViewName] | null;
  };

  /** Sends at most one `cyclopedia-request`: only on the player's click. */
  'game-views:cyclopedia': { request: { slotId: string }; response: CyclopediaAnswer };

  /** At most one `set-hunt-favorites`: only on the player's click on a hunt's star. */
  'game-views:set-hunt-favorite': {
    request: { slotId: string; huntId: string; isFavorite: boolean };
    response: boolean;
  };

  /** One `start-hunt`, `change-hunt` or `leave-hunt`: only on the player's click. */
  'game-views:hunt-action': {
    request: { slotId: string; huntId: string; tier: number; action: HuntAction };
    response: undefined;
  };

  /** At most one message: only on the player's click on the Route page. */
  'game-views:hunt-route': {
    request: { slotId: string; action: HuntRouteAction };
    response: undefined;
  };

  /** At most one message: only on the player's click on a notice. */
  'game-views:hunt-entry-answer': {
    request: { slotId: string; answer: HuntEntryAnswer };
    response: undefined;
  };

  /** At most one `leave-training`: only on the player's click on the panel's "Cancel". */
  'game-views:leave-training': { request: { slotId: string }; response: undefined };

  /** At most one `claim-daily-reward`: only on the player's click. */
  'game-views:claim-daily-reward': {
    request: { slotId: string; itemId: number };
    response: boolean;
  };

  /** One `prey-pick`: only on the player's click. */
  'game-views:prey-pick': {
    request: { slotId: string; slot: number; index: number };
    response: undefined;
  };

  /** One `prey-list-reroll`: only on the player's click. */
  'game-views:prey-reroll': { request: { slotId: string; slot: number }; response: undefined };
  /** One `bosstiary-request`: only on the player's click. It comes in the character sheet. */
  'game-views:bosstiary-open': { request: { slotId: string }; response: undefined };
  /** At most one message: only on the player's click on a boss room notice. */
  'game-views:boss-notice-answer': {
    request: { slotId: string; answer: BossNoticeAnswer };
    response: undefined;
  };
  /** One `daily-boss-open`: only on the player's click that opens Adventures' Bosses. */
  'game-views:daily-bosses-open': { request: { slotId: string }; response: undefined };
  /** One `daily-boss-create`: only on the player's click on "Open a room". */
  'game-views:boss-room-create': {
    request: { slotId: string; bossId: string; isPublic: boolean };
    response: undefined;
  };
  /** One `daily-boss-join`: only on the player's click on a room's "Join". */
  'game-views:boss-room-join': {
    request: { slotId: string; bossId: string; roomId: string; password?: string };
    response: undefined;
  };
  /** One `daily-boss-leave`: only on the player's click on "Leave the room". */
  'game-views:boss-room-leave': { request: { slotId: string }; response: undefined };
  /** At most one message: only on the player's click in the boss room. */
  'game-views:boss-room-action': {
    request: { slotId: string; action: BossRoomAction };
    response: undefined;
  };
  /** One `bosstiary-pattern`: only on the player's choice in a boss's "Default". */
  'game-views:boss-default': {
    request: { slotId: string; bossId: string; stars: number };
    response: undefined;
  };
  /** One `bestiary-unlock`: only on the player's click. False when nothing went out. */
  'game-views:bestiary-unlock': {
    request: { slotId: string; monsterId: string };
    response: boolean;
  };
  /** The kinds of actions, read from the site's scripts; null when that fails. */
  'game-views:action-catalog': { request: { slotId: string }; response: ActionCatalog | null };
  /** At most one `set-action-slot`: only on the player's click in the skill window. */
  'game-views:action-bar-edit': {
    request: { slotId: string; edit: ActionBarEdit };
    response: undefined;
  };
  /** At most one message about the action sets: only on the player's click. */
  'game-views:action-set': {
    request: { slotId: string; click: ActionSetClick };
    response: undefined;
  };
  /** At most one `battle-settings`: only on the player's click. */
  'game-views:battle-click': {
    request: { slotId: string; click: BattleClick };
    response: undefined;
  };
  /** At most one `import-action-bar`: only on the player's "Save order". False: not sent. */
  'game-views:action-bar-order': {
    request: { slotId: string; order: ActionBarOrder };
    response: boolean;
  };
  /** The actions saved in the skill window; kept by the app, nothing is sent to the game. */
  'shell:saved-actions': { request: null; response: SavedAction[] };
  'shell:save-action': { request: { change: ActionChange }; response: SavedAction[] };
  'shell:remove-saved-action': { request: { key: string }; response: SavedAction[] };
  /** One `market-browse`, `shop-open`…, which only read: a click, or the screen loading. */
  /** At most one message: only on the player's click in the shrine window (or Back to it). */
  'game-views:imbuing-action': {
    request: { slotId: string; action: ImbuingAction };
    response: undefined;
  };

  'game-views:market-action': {
    request: { slotId: string; action: MarketAction };
    response: undefined;
  };
  /** One `market-create-offer`: only on the player's "Create offer". */
  'game-views:market-offer': {
    request: { slotId: string; offer: OfferDraft };
    response: undefined;
  };
  /** One `market-accept-offer`: only on the player's "Confirm buy" or "Confirm sell". */
  'game-views:market-accept': {
    request: { slotId: string; take: OfferTake };
    response: undefined;
  };
  /** One `shop-buy`, `shop-sell` or `valuables-buy`: only on the player's confirmation. */
  'game-views:trader-trade': {
    request: { slotId: string; trade: TraderTrade };
    response: undefined;
  };
  /** The account's invites, asked of the site when the referral window opens. */
  'game-views:referrals': { request: { slotId: string }; response: ReferralsView | null };
  /** One `vip-add`, `party-invite-name`…: only on the player's click. */
  'game-views:social-action': {
    request: { slotId: string; action: SocialAction };
    response: undefined;
  };
  /**
   * At most one `guild-…` message: only on the player's click. false: not sent, the rank or the
   * guild doesn't allow it any more.
   */
  'game-views:guild-action': {
    request: { slotId: string; action: GuildAction };
    response: boolean;
  };

  /** One `quick-sell-configure`: only on the player's click; null takes the mark off. */
  'game-views:dispatch-mark': {
    request: { slotId: string; itemId: number; destination: DispatchDestination | null };
    response: boolean;
  };
  /** At most one message: only on the player's click in an item's menu, or an item dropped. */
  'game-views:item-click': { request: ItemClickRequest; response: undefined };
  /** One `depot-open`: only on the player's click on "Depot". */
  'game-views:depot-open': { request: { slotId: string }; response: undefined };
  /** One `depot-close`: only on the player's click that closes the depot window. */
  'game-views:depot-close': { request: { slotId: string }; response: undefined };
  /** One `sort-depot`: only on the player's click on "Apply". */
  'game-views:depot-sort': {
    request: { slotId: string; categories: string[] };
    response: undefined;
  };
  /** At most one `account-chest`: only on the player's click in the depot's Account chest tab. */
  'game-views:account-chest': {
    request: { slotId: string; action: AccountChestAction };
    response: undefined;
  };
  /** One `set-auto-loot`: only on the player's click on a "Take" box or "Take all / none". */
  'game-views:loot-take': {
    request: { slotId: string; itemIds: number[]; isTaken: boolean };
    response: boolean;
  };
  /** One `import-loot-config`: only on the player's click on "Sell / Depot / Guild all". */
  'game-views:loot-mark-all': {
    request: {
      slotId: string;
      itemIds: number[];
      destination: DispatchDestination;
      listedCount: number;
    };
    response: boolean;
  };
  /** One `import-loot-config`: only on the player's click on "Import" under a pasted code. */
  'game-views:loot-import': {
    request: { slotId: string; entries: LootCodeEntry[]; listedCount: number };
    response: boolean;
  };
  /** What main was told of the slot's loot before the window listened. */
  'game-views:loot-view': {
    request: { slotId: string };
    response: { setup: LootSetup | null; hunts: HuntSummary[] | null };
  };
  /** One `hunt-quick-sell` or `shop-quick-sell`: only on the player's click on "Dispatch". */
  'game-views:dispatch-loot': { request: { slotId: string }; response: undefined };
  /** One `hunt-sell-skip`: only on the player's click. */
  'game-views:dispatch-skip': { request: { slotId: string }; response: undefined };
  /** One `set-hunt-sell-rules`: only on the player's click on a switch. */
  'game-views:dispatch-rules': {
    request: { slotId: string; rules: SellRules };
    response: undefined;
  };

  /** One `twitch-open`: only on the player's click. */
  'game-views:twitch-open': { request: { slotId: string }; response: undefined };

  /** One `twitch-broadcast`: only on the player's click. */
  'game-views:twitch-broadcast': {
    request: { slotId: string; isOn: boolean };
    response: undefined;
  };

  /** The in-app notification cards a slot's game page shows; none removes them. */
  'game-views:show-notices': {
    request: { slotId: string; notices: PageNotice[] };
    response: undefined;
  };

  /** What the character was seen to kill in each hunt, for the Route page's estimates. */
  'hunt-rates:view': { request: { character: string }; response: HuntKillRates };

  /** Every character's loot, for the Drops page; changes are said as `drops:changed`. */
  'drops:view': { request: null; response: DropHistory };

  /** What the overlay shows above the game views: Settings, the Alt covers or nothing. */
  /** Settings → Loot, for the Character screen's item cells: as the window loads. */
  'shell:loot-colors': { request: null; response: LootColorSettings };
  'shell:key-bindings': { request: null; response: KeyboardBindings };
  /** Settings → Frame rate counter, for minimal mode's panes: as the window loads. */
  'shell:show-frame-rate': { request: null; response: boolean };
  /** Minimal mode's Map "Visibility": read by the Map, saved on each of its clicks. */
  'shell:map-overlays': { request: null; response: MapOverlaySettings };
  'shell:save-map-overlays': { request: MapOverlaySettings; response: undefined };
  /** Minimal mode's Map zooms: read as the window loads, one saved once it stops changing. */
  'shell:map-zooms': { request: null; response: MapZooms };
  'shell:save-map-zoom': { request: MapZoom; response: undefined };
  /** Minimal mode's Route page sort menu: read as the window loads, saved on each of its clicks. */
  'shell:route-sort': { request: null; response: RouteSortSettings };
  'shell:save-route-sort': { request: RouteSortSettings; response: undefined };
  /** Minimal mode's Bestiary sort menu: read as the window loads, saved on each of its clicks. */
  'shell:bestiary-sort': { request: null; response: BestiarySortSettings };
  'shell:save-bestiary-sort': { request: BestiarySortSettings; response: undefined };
  'shell:set-overlay': { request: OverlayState; response: undefined };

  /** The overlay page's state when it loads; changes come as `overlay:state-changed`. */
  'overlay:state': { request: null; response: OverlayState };

  /** Settings closed in the overlay (×, Escape). */
  'overlay:close-settings': { request: null; response: undefined };

  /** A pane dropped on another under the Alt covers: the same swap as a tile drag. */
  'overlay:swap-panes': { request: PaneSwap; response: undefined };

  /** The settings, when the Settings window opens. */
  'overlay:settings': { request: null; response: AppSettings };

  /** What the app runs with of the settings read only at start: a different saved one needs a restart. */
  'overlay:restart-settings': { request: null; response: RestartSettings };

  /** Settings' "Restart now": "Restart the app?" first, if the app asks before closing. */
  'overlay:restart': { request: null; response: undefined };

  /** A setting changed in the Settings window: all of them, applied to the game views and saved. */
  'overlay:save-settings': { request: AppSettings; response: undefined };
  /** Settings → Notifications' upload button: the system's file dialog, the file copied in. */
  'overlay:choose-sound': {
    request: { eventId: NotificationEventId };
    response: Extract<SoundChoice, { kind: 'custom' }> | null;
  };

  /** A custom sound's bytes, for its preview; null when it's gone. */
  'overlay:read-sound': { request: { file: string }; response: Uint8Array | null };

  /** Settings → Dev mode's test button: a sample notification with its sound. */
  'overlay:test-notification': { request: null; response: undefined };

  /** Settings → Dev mode: a sample in-app notification in the focused pane. */
  'overlay:sample-in-app-notification': { request: null; response: undefined };

  /** Settings → Dev mode: the system's file manager on logs/messages/. */
  'overlay:open-recordings': { request: null; response: undefined };

  /** Settings → Dev mode: a 10 s Chromium trace into logs/traces/; its path, null if refused. */
  'overlay:record-trace': { request: null; response: string | null };

  /** "Close the app?" answered: close, and with `dontAskAgain` never ask again; or cancel. */
  'overlay:answer-exit': { request: ExitAnswer; response: undefined };

  /** The update badge's status when the window loads; changes come as `app:update-status-changed`. */
  'app:update-status': { request: null; response: AppUpdateStatus };
  /** Whether an update brought changes the player hasn't had shown. */
  'shell:changelog-pending': { request: null; response: boolean };
  /** The changelog's releases, newest first. */
  'overlay:changelog': {
    request: null;
    response: { unseen: ChangelogRelease[]; all: ChangelogRelease[] };
  };
  /** What came with the update is seen: closes it. */
  'overlay:close-changelog': { request: null; response: undefined };

  /** The badge's "Restart": main asks to confirm, then installs the downloaded version. */
  'app:restart-to-update': { request: null; response: undefined };

  /** The update window's state when its page loads; changes come as `update:state-changed`. */
  'update:state': { request: null; response: UpdateWindowState };

  /** "Later": opens the app; a download keeps going and installs when the app quits. */
  'update:later': { request: null; response: undefined };

  /** "Update & restart": installs the downloaded version and starts it. */
  'update:install': { request: null; response: undefined };
}

export type InvokeChannel = keyof InvokeChannels;

export type InvokeRequest<Channel extends InvokeChannel> = InvokeChannels[Channel]['request'];

export type InvokeResponse<Channel extends InvokeChannel> = InvokeChannels[Channel]['response'];
