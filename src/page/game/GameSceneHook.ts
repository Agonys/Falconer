import { log, type PageLog } from '@page/log';
import type { GameScene } from './GameScene';

type SceneMethod = (this: GameScene, ...args: unknown[]) => unknown;
export type ScenePrototype = Record<string, unknown>;
type InstanceListener = (scene: GameScene) => void;

interface Skip {
  methodNames: readonly string[];
  shouldSkip: () => boolean;
}

function getMethodNames(prototype: ScenePrototype): string[] {
  return Object.getOwnPropertyNames(prototype).filter((name) => {
    const { value } = Object.getOwnPropertyDescriptor(prototype, name) ?? {};

    return name !== 'constructor' && typeof value === 'function';
  });
}

/**
 * Whether Phaser has set the scene up. The site's front page already calls scene methods on one
 * that isn't, without its `game`.
 */
function isRunningScene(scene: unknown): scene is GameScene {
  const { game } = Object(scene) as Partial<GameScene>;

  return typeof game?.loop === 'object' && game.loop !== null;
}

/**
 * The game's world scene. The game keeps no reference to it, so every method of its class is
 * wrapped until the first call on a running scene, which hands over `this` and puts them all
 * back. Tweaks can also have some of its methods skipped. See docs/page-tweaks.md, "The world
 * scene".
 */
export class GameSceneHook {
  private scene: GameScene | null = null;

  private prototype: ScenePrototype | null = null;

  private readonly listeners: InstanceListener[] = [];

  private readonly skips: Skip[] = [];

  constructor(private readonly log: PageLog) {}

  get instance(): GameScene | null {
    return this.scene;
  }

  /** Now if it's known, and again whenever the game makes a new one. */
  onInstance(listener: InstanceListener): void {
    this.listeners.push(listener);
    if (this.scene) listener(this.scene);
  }

  attach(prototype: ScenePrototype): void {
    if (this.prototype) return;

    this.prototype = prototype;
    for (const skip of this.skips) this.applySkip(prototype, skip);
    this.catchInstance(prototype);
  }

  /**
   * These methods of the scene do nothing while `shouldSkip` says so. Their wrappers stay for
   * good, and hand over the scene too, so a new one (after a logout) is noticed on its first call.
   */
  skipMethods(methodNames: readonly string[], shouldSkip: () => boolean): void {
    const skip = { methodNames, shouldSkip };
    this.skips.push(skip);
    if (this.prototype) this.applySkip(this.prototype, skip);
  }

  private applySkip(prototype: ScenePrototype, { methodNames, shouldSkip }: Skip): void {
    const setInstance = (scene: GameScene): void => this.setInstance(scene);

    for (const name of methodNames) {
      const method = prototype[name];
      if (typeof method !== 'function') {
        this.log.warn('the game scene has no method to skip', name);
        continue;
      }

      prototype[name] = function skippable(this: GameScene, ...args: unknown[]) {
        if (isRunningScene(this)) setInstance(this);
        if (shouldSkip()) return undefined;

        return (method as SceneMethod).apply(this, args);
      };
    }
  }

  private catchInstance(prototype: ScenePrototype): void {
    const methods = new Map(
      getMethodNames(prototype).map((name) => [name, prototype[name] as SceneMethod]),
    );
    const wrappers = new Map<string, SceneMethod>();
    // A method another tweak wrapped meanwhile keeps its wrapper.
    const restore = (): void => {
      for (const [name, method] of methods) {
        if (prototype[name] === wrappers.get(name)) prototype[name] = method;
      }
    };
    const setInstance = (scene: GameScene): void => this.setInstance(scene);

    for (const [name, method] of methods) {
      const wrapper = function caught(this: GameScene, ...args: unknown[]) {
        if (isRunningScene(this)) {
          restore();
          setInstance(this);
        }

        return method.apply(this, args);
      };
      wrappers.set(name, wrapper);
      prototype[name] = wrapper;
    }
  }

  private setInstance(scene: GameScene): void {
    if (this.scene === scene) return;

    this.scene = scene;
    // The listeners run inside the game's own call: a tweak that fails must not break it.
    for (const listener of this.listeners) {
      try {
        listener(scene);
      } catch (error) {
        this.log.error('a tweak failed on the new game scene', error);
      }
    }
  }
}

export const gameScene = new GameSceneHook(log);
