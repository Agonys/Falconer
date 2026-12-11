import { FloatingTextsController } from '@features/floatingTexts/page/FloatingTextsController';
import { FrameRateController } from '@features/frameRate/page/FrameRateController';
import { LightingController } from '@features/lighting/page/LightingController';
import { SpellEffectsController } from '@features/spellEffects/page/SpellEffectsController';
import type { GameViewSettings } from '@shared/settings/AppSettings';
import { frameMonitor } from './frames/FrameMonitor';
import { gameScene } from './game/GameSceneHook';
import { gameState } from './game/GameStateHook';
import { hookGameScene } from './game/hookGameScene';
import { hookGameState } from './game/hookGameState';
import { log } from './log';
import { pageSettings } from './PageSettings';
import { Registry } from './Registry';

/** What main calls in the page, after running this script in it (main/game/runPageTweaks). */
export interface FalconerPage {
  applySettings(settings: GameViewSettings): void;
}

declare global {
  interface Window {
    falconerPage?: FalconerPage;
  }
}

function start(): void {
  window.falconerPage = { applySettings: (settings) => pageSettings.apply(settings) };
  hookGameScene(gameScene, log);
  hookGameState(gameState, log);

  const registry = new Registry(log);
  registry.loadAll([
    new FloatingTextsController(gameScene, pageSettings, frameMonitor),
    new LightingController(gameScene, pageSettings, log),
    new SpellEffectsController(gameState, pageSettings, log),
    new FrameRateController(gameScene, pageSettings),
  ]);
  log.info('started:', registry.names.join(', '));
}

// Main runs it once per page load; a second copy would wrap the game twice.
if (window.falconerPage) log.warn('already running; second copy skipped');
else start();
