import { FloatingTextsController } from '@features/floatingTexts/page/FloatingTextsController';
import { FrameRateController } from '@features/frameRate/page/FrameRateController';
import { FriendInviteController } from '@features/friendInvite/page';
import { HuntLootListController } from '@features/huntLoot/page/HuntLootListController';
import { HuntReportColumnsController } from '@features/huntReportColumns/page';
import { LightingController } from '@features/lighting/page/LightingController';
import { LootColorsController } from '@features/lootColors/page/LootColorsController';
import { MarketResizeController } from '@features/marketWindow/page/MarketResizeController';
import { MinimizeWindowsController } from '@features/minimizeWindows/page/MinimizeWindowsController';
import { NavIconsController } from '@features/navIcons/page/NavIconsController';
import { PortraitController } from '@features/portrait/page/PortraitController';
import { SpellEffectsController } from '@features/spellEffects/page/SpellEffectsController';
import { TopBarController } from '@features/topBar/page/TopBarController';
import { TwitchKeepPlayingController } from '@features/twitchPlayer/page/TwitchKeepPlayingController';
import { pageWindowSpots, WindowPositionsController } from '@features/windowPositions/page';
import type { WindowSpots } from '@features/windowPositions/shared';
import type { GameViewSettings } from '@shared/settings/AppSettings';
import { domObserver } from './dom/DomObserver';
import { frameMonitor } from './frames/FrameMonitor';
import { auctionPrices } from './game/AuctionPrices';
import { gameScene } from './game/GameSceneHook';
import { gameState } from './game/GameStateHook';
import { hookGameScene } from './game/hookGameScene';
import { type PageLootMessage, sendLootMessage } from './game/sendLootMessage';
import { Logger } from './Logger';
import { pageSettings } from './PageSettings';
import { pageZoom } from './PageZoom';
import { Registry } from './Registry';

/** What main calls in the page, after running this script in it (main/game/runPageTweaks). */
export interface FalconerPage {
  applySettings(settings: GameViewSettings): void;
  applyWindowSpots(spots: WindowSpots): void;
  /** The view's zoom factor, which the page can't tell from its own screen scale. */
  applyZoom(zoom: number): void;
  /** The player's click on a loot choice outside the page: one message. False: not sent. */
  sendLoot(message: PageLootMessage): boolean;
}

declare global {
  interface Window {
    falconerPage?: FalconerPage;
  }
}

function start(): void {
  window.falconerPage = {
    applySettings: (settings) => pageSettings.apply(settings),
    applyWindowSpots: (spots) => pageWindowSpots.apply(spots),
    applyZoom: (zoom) => pageZoom.apply(zoom),
    sendLoot: (message) => sendLootMessage(gameState.instance, message),
  };
  hookGameScene(gameScene);
  gameState.find();
  auctionPrices.find();

  const registry = new Registry();
  registry.loadAll([
    new FloatingTextsController(gameScene, pageSettings, frameMonitor),
    new LightingController(gameScene, pageSettings),
    new SpellEffectsController(gameScene, pageSettings),
    new FrameRateController(gameScene, pageSettings, pageZoom),
    new WindowPositionsController(pageSettings, pageWindowSpots, domObserver),
    new MinimizeWindowsController(pageSettings, domObserver),
    new MarketResizeController(pageSettings, domObserver),
    new FriendInviteController(pageSettings, domObserver, gameState),
    new NavIconsController(pageSettings),
    new TopBarController(pageSettings, domObserver, gameState),
    new TwitchKeepPlayingController(),
    new PortraitController(domObserver),
    new LootColorsController(pageSettings, domObserver, gameState, auctionPrices),
    new HuntLootListController(pageSettings, domObserver),
    new HuntReportColumnsController(pageSettings, domObserver),
  ]);
  Logger.info('started:', registry.names.join(', '));
}

// Main runs it once per page load; a second copy would wrap the game twice.
if (window.falconerPage) Logger.warn('already running; second copy skipped');
else start();
