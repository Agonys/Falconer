import type { InAppNotification } from '@shared/notifications/inAppNotifications';
import type { OverlayState, PaneSwap } from '@shared/overlay/OverlayState';
import type { KeyboardBindings } from '@shared/settings/keyboardBindings';
import type { LootColorSettings } from '@shared/settings/lootColors';
import type { PlaySoundRequest } from '@shared/sounds/PlaySoundRequest';
import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
import type { Cyclopedia } from '@shared/views/Cyclopedia';
import type { GameViewAccount } from '@shared/views/GameViewAccount';
import type { GameViewCharacter } from '@shared/views/GameViewCharacter';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import type { HuntSummary } from '@shared/views/HuntSummary';
import type { ItemValues } from '@shared/views/ItemValues';
import type { LootSetup } from '@shared/views/LootSetup';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import type { OwnViewEvent } from '@shared/views/OwnViews';
import type { MapCreature, MapTerrain } from '@shared/views/SlotMap';
import type { TwitchPlayerState } from '@shared/views/TwitchPlayerState';

/** Messages the main process pushes to a window, by channel name, with their payload. */
export interface EventChannels {
  /** The update window's new state: download progress, then ready. */
  'update:state-changed': UpdateWindowState;

  /** A click in this slot's game page: its pane takes the focus. */
  'game-views:focused': { slotId: string };

  /** Who entered or left the game in this slot's game page. */
  'game-views:character': GameViewCharacter;

  /** The account in this slot's page: its last character from the site's list, or signed out. */
  'game-views:account': GameViewAccount;

  /** The character's portrait in this slot's game page, as the game drew it (a PNG data URL). */
  'game-views:portrait': { slotId: string; portrait: string };

  /** The slot's own connection (minimal mode's socket): a new state, or a ping back. */
  'game-views:own-status': OwnConnectionStatus;

  /** A view of the slot's character, from our own socket (`OwnViews`). */
  'game-views:own-view': OwnViewEvent;

  /** The game's Cyclopedia, the same for every character. */
  'game-views:cyclopedia': { cyclopedia: Cyclopedia };
  /** The NPCs' and the market's prices, each time the game tells them. */
  'game-views:item-values': ItemValues;
  /** The slot's loot choices, from whichever socket is in the game; null: none is. */
  'game-views:loot-setup': { slotId: string; setup: LootSetup | null };
  /** The hunt catalog of the same socket, for the Loot presets page. */
  'game-views:loot-hunts': { slotId: string; hunts: HuntSummary[] | null };

  /** The Map screen's terrain for this slot, from our own socket: another instance, or none. */
  'game-views:map-terrain': { slotId: string; terrain: MapTerrain | null };

  /** The creatures on this slot's map, at most 10 times a second. */
  'game-views:map-creatures': { slotId: string; creatures: MapCreature[] };

  /** A slot's Twitch player in minimal mode: open, playing. */
  'twitch-player:state-changed': TwitchPlayerState;

  /** F1–F4 and Alt from a game page that has the keyboard. */
  'game-views:key': GameViewKey;

  /** To the overlay page: what to show now. */
  'overlay:state-changed': OverlayState;

  /** To the window: a setting changed; these are Settings → Loot's now. */
  'shell:loot-colors-changed': LootColorSettings;
  'shell:key-bindings-changed': KeyboardBindings;

  /** To the window: a setting changed; whether the frame rate counter is on now. */
  'shell:show-frame-rate-changed': boolean;

  /** The overlay put up a modal over the whole window, or took it down. */
  'shell:modal-changed': boolean;
  'shell:settings-closed': null;
  /** The player closed "What's new". */
  'shell:changelog-closed': null;

  /** The drop history changed: the Drops page asks for it again (`drops:view`). */
  'drops:changed': null;

  /** To the window: a notification's sound, at its volume. */
  'shell:play-sound': PlaySoundRequest;

  /** To the window: a card to show at the top right of a slot's pane. */
  'shell:in-app-notification': InAppNotification;

  /** A click on a card drawn in a game page. */
  'game-views:notice-dismissed': { id: number };

  /** To the window: two panes were swapped under the Alt covers. */
  'shell:panes-swapped': PaneSwap;

  /** An update found while the app runs: download progress, then ready. */
  'app:update-status-changed': AppUpdateStatus;
}

export type EventChannel = keyof EventChannels;

export type EventPayload<Channel extends EventChannel> = EventChannels[Channel];
