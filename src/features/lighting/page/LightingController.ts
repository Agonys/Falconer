import { BaseController } from '@page/BaseController';
import type { GameScene, VisualFeatures } from '@page/game/GameScene';
import type { GameSceneHook } from '@page/game/GameSceneHook';
import type { PageLog } from '@page/log';
import type { PageSettings } from '@page/PageSettings';

/**
 * The map's darkness and lights, off by the game's own switch (`devVisualFeatures.lighting`).
 * See docs/page-tweaks.md, "Lighting".
 */
export class LightingController extends BaseController {
  readonly name = 'lighting';

  /** What the game gave each scene, to put back; and our copy with lighting off. */
  private readonly gameFeatures = new WeakMap<GameScene, VisualFeatures>();
  private readonly unlitFeatures = new WeakMap<GameScene, VisualFeatures>();

  private hasWarned = false;

  constructor(
    private readonly gameScene: GameSceneHook,
    private readonly settings: PageSettings,
    private readonly log: PageLog,
  ) {
    super();
  }

  init(): void {
    this.settings.onChange(() => this.apply());
    this.gameScene.onInstance(() => this.apply());
  }

  private apply(): void {
    const scene = this.gameScene.instance;
    if (!scene) return;

    const features = scene.devVisualFeatures;
    if (typeof features?.lighting !== 'boolean') {
      this.warnOnce();
      return;
    }

    if (!this.gameFeatures.has(scene)) this.gameFeatures.set(scene, features);
    const wanted = this.settings.current.lighting
      ? this.gameFeatures.get(scene)
      : this.getUnlitFeatures(scene);
    if (wanted && scene.devVisualFeatures !== wanted) scene.devVisualFeatures = wanted;
  }

  private getUnlitFeatures(scene: GameScene): VisualFeatures | undefined {
    const gameFeatures = this.gameFeatures.get(scene);
    if (!gameFeatures) return undefined;

    const unlit =
      this.unlitFeatures.get(scene) ?? Object.freeze({ ...gameFeatures, lighting: false });
    this.unlitFeatures.set(scene, unlit);

    return unlit;
  }

  private warnOnce(): void {
    if (this.hasWarned) return;

    this.hasWarned = true;
    this.log.warn('the game scene has no lighting switch; lighting stays as the game has it');
  }
}
