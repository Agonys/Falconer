import { BaseController } from '@page/BaseController';
import type { FrameMonitor } from '@page/frames/FrameMonitor';
import type { GameSceneHook } from '@page/game/GameSceneHook';
import type { PageSettings } from '@page/PageSettings';

/** Damage, healing and experience numbers; spell words and speech. */
const FLOATING_TEXT_METHODS = ['queueMergedFloat', 'showFloatingText', 'showSayById'];

/**
 * Floating texts over the map: off in the settings, and never as a backlog. See
 * docs/page-tweaks.md, "Floating texts".
 */
export class FloatingTextsController extends BaseController {
  readonly name = 'floatingTexts';

  constructor(
    private readonly gameScene: GameSceneHook,
    private readonly settings: PageSettings,
    private readonly frameMonitor: FrameMonitor,
  ) {
    super();
  }

  init(): void {
    this.frameMonitor.start();
    this.gameScene.skipMethods(
      FLOATING_TEXT_METHODS,
      () => !this.settings.current.floatingTexts || this.frameMonitor.isCatchingUp(),
    );
  }
}
