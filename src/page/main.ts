import { FloatingTextsController } from '@features/floatingTexts/page/FloatingTextsController';
import { FrameRateController } from '@features/frameRate/page/FrameRateController';
import { LightingController } from '@features/lighting/page/LightingController';
import { LootColorsController } from '@features/lootColors/page/LootColorsController';
import { MinimizeWindowsController } from '@features/minimizeWindows/page/MinimizeWindowsController';
import { NavIconsController } from '@features/navIcons/page/NavIconsController';
import { SpellEffectsController } from '@features/spellEffects/page/SpellEffectsController';
import { TopBarController } from '@features/topBar/page/TopBarController';
import { TwitchKeepPlayingController } from '@features/twitchPlayer/page/TwitchKeepPlayingController';
import { pageWindowSpots } from '@features/windowPositions/page/PageWindowSpots';
import { WindowPositionsController } from '@features/windowPositions/page/WindowPositionsController';
import type { GameViewSettings } from '@shared/settings/AppSettings';
import type { WindowSpots } from '@shared/windowSpots/WindowSpot';
import { domObserver } from './dom/DomObserver';
import { frameMonitor } from './frames/FrameMonitor';
import { auctionPrices } from './game/AuctionPrices';
import { gameScene } from './game/GameSceneHook';
import { gameState } from './game/GameStateHook';
import { hookGameScene } from './game/hookGameScene';
import { log } from './log';
import { pageSettings } from './PageSettings';
import { pageZoom } from './PageZoom';
import { Registry } from './Registry';

/** What main calls in the page, after running this script in it (main/game/runPageTweaks). */
export interface FalconerPage {
  applySettings(settings: GameViewSettings): void;
  applyWindowSpots(spots: WindowSpots): void;
  /** The view's zoom factor, which the page can't tell from its own screen scale. */
  applyZoom(zoom: number): void;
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
  };
  hookGameScene(gameScene, log);
  gameState.find(log);
  auctionPrices.find(log);

  const registry = new Registry(log);
  registry.loadAll([
    new FloatingTextsController(gameScene, pageSettings, frameMonitor),
    new LightingController(gameScene, pageSettings, log),
    new SpellEffectsController(gameScene, pageSettings, log),
    new FrameRateController(gameScene, pageSettings, pageZoom),
    new WindowPositionsController(pageSettings, pageWindowSpots, domObserver),
    new MinimizeWindowsController(pageSettings, domObserver, log),
    new NavIconsController(pageSettings),
    new TopBarController(pageSettings, domObserver, gameState),
    new TwitchKeepPlayingController(log),
    new LootColorsController(pageSettings, domObserver, gameState, auctionPrices),
  ]);
  log.info('started:', registry.names.join(', '));
}

// Main runs it once per page load; a second copy would wrap the game twice.
if (window.falconerPage) log.warn('already running; second copy skipped');
else start();
