import type { GameScene } from '@page/game/GameScene';
import { GameSceneHook, type ScenePrototype } from '@page/game/GameSceneHook';
import { Logger } from '@page/Logger';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  for (const level of ['info', 'warn', 'error'] as const) vi.spyOn(Logger, level);
});

afterEach(() => {
  vi.restoreAllMocks();
});

type TestScene = GameScene & { update(): string; draw(): void };

function createSceneClass() {
  const update = vi.fn(() => 'updated');
  const draw = vi.fn();
  const prototype: ScenePrototype = { update, draw };
  const createScene = (fields: object = { game: { loop: {} } }): TestScene =>
    Object.assign(Object.create(prototype), fields);

  return { prototype, update, draw, createScene };
}

function createHook() {
  return { hook: new GameSceneHook() };
}

describe('GameSceneHook', () => {
  describe('after the first call of a running scene’s method', () => {
    it('knows the scene and tells its listeners', () => {
      const { prototype, createScene } = createSceneClass();
      const { hook } = createHook();
      const listener = vi.fn();
      hook.onInstance(listener);
      hook.attach(prototype);
      const scene = createScene();
      scene.update();

      expect(hook.instance).toBe(scene);
      expect(listener).toHaveBeenCalledWith(scene);
    });

    it('puts the game’s own methods back, having still run the call', () => {
      const { prototype, update, draw, createScene } = createSceneClass();
      const { hook } = createHook();
      hook.attach(prototype);
      const result = createScene().update();

      expect(result).toBe('updated');
      expect(prototype.update).toBe(update);
      expect(prototype.draw).toBe(draw);
    });

    it('keeps a method that someone else wrapped meanwhile', () => {
      const { prototype, createScene } = createSceneClass();
      const { hook } = createHook();
      hook.attach(prototype);
      const otherWrapper = vi.fn();
      prototype.draw = otherWrapper;
      createScene().update();

      expect(prototype.draw).toBe(otherWrapper);
    });
  });

  describe('when a scene without its game calls a method', () => {
    it('hands nothing over and waits for a running scene', () => {
      const { prototype, update, createScene } = createSceneClass();
      const { hook } = createHook();
      hook.attach(prototype);
      createScene({}).update();

      expect(hook.instance).toBeNull();
      expect(prototype.update).not.toBe(update);
    });
  });

  describe('when a listener throws', () => {
    it('logs it, and the game’s call still runs', () => {
      const { prototype, update, createScene } = createSceneClass();
      const { hook } = createHook();
      hook.onInstance(() => {
        throw new Error('broken tweak');
      });
      hook.attach(prototype);
      const result = createScene().update();

      expect(result).toBe('updated');
      expect(update).toHaveBeenCalledOnce();
      expect(Logger.error).toHaveBeenCalledOnce();
    });
  });

  it('tells a listener added later about the scene it already has', () => {
    const { prototype, createScene } = createSceneClass();
    const { hook } = createHook();
    hook.attach(prototype);
    const scene = createScene();
    scene.draw();
    const listener = vi.fn();
    hook.onInstance(listener);

    expect(listener).toHaveBeenCalledWith(scene);
  });
});

describe('GameSceneHook.skipMethods', () => {
  it('skips the method while asked to, and runs it again once not', () => {
    const { prototype, draw, createScene } = createSceneClass();
    const { hook } = createHook();
    let shouldSkip = true;
    hook.skipMethods(['draw'], () => shouldSkip);
    hook.attach(prototype);
    const scene = createScene();
    scene.draw();
    shouldSkip = false;
    scene.draw();

    expect(draw).toHaveBeenCalledOnce();
  });

  it('keeps skipping after the scene was handed over', () => {
    const { prototype, draw, createScene } = createSceneClass();
    const { hook } = createHook();
    hook.skipMethods(['draw'], () => true);
    hook.attach(prototype);
    const scene = createScene();
    scene.update();
    scene.draw();

    expect(hook.instance).toBe(scene);
    expect(draw).not.toHaveBeenCalled();
  });

  it('skips a method asked for after the class was found', () => {
    const { prototype, draw, createScene } = createSceneClass();
    const { hook } = createHook();
    hook.attach(prototype);
    hook.skipMethods(['draw'], () => true);
    createScene().draw();

    expect(draw).not.toHaveBeenCalled();
  });

  it('hands over a new scene from a skipped method', () => {
    const { prototype, createScene } = createSceneClass();
    const { hook } = createHook();
    hook.skipMethods(['draw'], () => true);
    hook.attach(prototype);
    createScene().update();
    const newScene = createScene();
    newScene.draw();

    expect(hook.instance).toBe(newScene);
  });
});
