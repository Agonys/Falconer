import { BaseController } from '@page/BaseController';
import type { GameScene } from '@page/game/GameScene';
import type { GameSceneHook } from '@page/game/GameSceneHook';
import type { PageLog } from '@page/log';
import type { PageSettings } from '@page/PageSettings';

const ALPHA_PROPERTY = 'spellEffectAlpha';

/**
 * How see-through spell effects and missiles are, 0–100 %. The scene gives each new one its
 * `spellEffectAlpha`, which here reads our setting, whatever the game's own option writes to it.
 * See docs/page-tweaks.md, "Spell effects".
 */
export class SpellEffectsController extends BaseController {
  readonly name = 'spellEffects';

  private readonly takenScenes = new WeakSet<GameScene>();

  private hasWarned = false;

  constructor(
    private readonly gameScene: GameSceneHook,
    private readonly settings: PageSettings,
    private readonly log: PageLog,
  ) {
    super();
  }

  init(): void {
    this.gameScene.onInstance((scene) => this.take(scene));
  }

  /** The game still writes its own value; it's kept, and unused, while the tweak runs. */
  private take(scene: GameScene): void {
    if (this.takenScenes.has(scene)) return;

    if (typeof scene[ALPHA_PROPERTY] !== 'number') {
      this.warnOnce();
      return;
    }

    let gameAlpha = scene[ALPHA_PROPERTY];
    Object.defineProperty(scene, ALPHA_PROPERTY, {
      configurable: true,
      enumerable: true,
      get: () => this.settings.current.spellEffectOpacity / 100,
      set: (alpha: number) => {
        gameAlpha = alpha;
      },
    });
    this.takenScenes.add(scene);
    this.log.info('spell effects follow the setting', { gameAlpha });
  }

  private warnOnce(): void {
    if (this.hasWarned) return;

    this.hasWarned = true;
    this.log.warn(
      'the game scene has no spell effect alpha; spell effects stay as the game has them',
    );
  }
}
