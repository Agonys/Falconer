import type { OverlayState, PaneSwap } from '@shared/overlay/OverlayState';
import type { LootColorSettings } from '@shared/settings/lootColors';
import type { PlaySoundRequest } from '@shared/sounds/PlaySoundRequest';
import type { AppUpdateStatus } from '@shared/updates/AppUpdateStatus';
import type { UpdateWindowState } from '@shared/updates/UpdateWindowState';
import type { ActionBarView, Cooldowns } from '@shared/views/ActionBar';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { Cyclopedia } from '@shared/views/Cyclopedia';
import type { DailyRewardChoice } from '@shared/views/DailyReward';
import type { GameViewAccount } from '@shared/views/GameViewAccount';
import type { GameViewCharacter } from '@shared/views/GameViewCharacter';
import type { GameViewKey } from '@shared/views/GameViewPlacement';
import type { GuildView } from '@shared/views/Guild';
import type { HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntSummary } from '@shared/views/HuntSummary';
import type { LootSetup } from '@shared/views/LootSetup';
import type { OwnConnectionStatus } from '@shared/views/OwnConnectionStatus';
import type { PreyView } from '@shared/views/Prey';
import type { MapCreature, MapTerrain } from '@shared/views/SlotMap';
import type { SocialView } from '@shared/views/Social';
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

  /** The hunt catalog our own socket for this slot was told. */
  'game-views:cyclopedia': { cyclopedia: Cyclopedia };
  'game-views:hunt-list': { slotId: string; hunts: HuntSummary[] };
  'game-views:hunt-favorites': { slotId: string; huntIds: string[] | null };

  /** The hunt about to start for this slot's character; null once its socket closed. */
  'game-views:hunt-entry': { slotId: string; view: HuntEntryView | null };

  /** The daily reward to claim in this slot; null once claimed, or its socket closed. */
  'game-views:daily-reward': { slotId: string; choices: DailyRewardChoice[] | null };

  /** The prey and gold our own socket for this slot was told; null once it closed. */
  'game-views:prey': { slotId: string; view: PreyView | null };
  /** The friends and ignored names our own socket was told; null once it closed. */
  'game-views:action-bar': { slotId: string; view: ActionBarView | null };
  'game-views:cooldowns': { slotId: string; cooldowns: Cooldowns | null };
  'game-views:social': { slotId: string; view: SocialView | null };
  /** The guild our own socket was told; null until told, and once it closed. */
  'game-views:guild': { slotId: string; view: GuildView | null };
  /** The outfit and inventory our socket for this slot was told; null once it closed. */
  /** The slot's loot choices, from whichever socket is in the game; null: none is. */
  'game-views:loot-setup': { slotId: string; setup: LootSetup | null };
  /** The hunt catalog of the same socket, for the Loot presets page. */
  'game-views:loot-hunts': { slotId: string; hunts: HuntSummary[] | null };
  'game-views:character-sheet': { slotId: string; sheet: CharacterSheet | null };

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

  /** To the window: a setting changed; whether the frame rate counter is on now. */
  'shell:show-frame-rate-changed': boolean;

  /** To the window: Settings was closed in the overlay. */
  'shell:settings-closed': null;

  /** The drop history changed: the Drops page asks for it again (`drops:view`). */
  'drops:changed': null;

  /** To the window: a notification's sound, at its volume. */
  'shell:play-sound': PlaySoundRequest;

  /** To the window: two panes were swapped under the Alt covers. */
  'shell:panes-swapped': PaneSwap;

  /** An update found while the app runs: download progress, then ready. */
  'app:update-status-changed': AppUpdateStatus;
}

export type EventChannel = keyof EventChannels;

export type EventPayload<Channel extends EventChannel> = EventChannels[Channel];
