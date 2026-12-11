import { log, type PageLog } from '@page/log';
import type { GameScene } from './GameScene';

type SceneMethod = (this: GameScene, ...args: unknown[]) => unknown;
export type ScenePrototype = Record<string, unknown>;
type InstanceListener = (scene: GameScene) => void;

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
 * back. See docs/page-tweaks.md, "The world scene".
 */
export class GameSceneHook {
  private scene: GameScene | null = null;

  private isAttached = false;

  private readonly listeners: InstanceListener[] = [];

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
    if (this.isAttached) return;

    this.isAttached = true;
    this.catchInstance(prototype);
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
