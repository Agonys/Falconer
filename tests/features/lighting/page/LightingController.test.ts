import { LightingController } from '@features/lighting/page/LightingController';
import type { GameScene } from '@page/game/GameScene';
import { GameSceneHook } from '@page/game/GameSceneHook';
import { PageSettings } from '@page/PageSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { describe, expect, it, vi } from 'vitest';

function startLighting(scene: Partial<GameScene>) {
  const prototype = { update: () => undefined };
  const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const hook = new GameSceneHook(log);
  hook.attach(prototype);
  const settings = new PageSettings();
  new LightingController(hook, settings, log).init();
  Object.assign(scene, { game: { loop: {} } });
  Object.setPrototypeOf(scene, prototype);
  (scene as { update(): void }).update();
  const setLighting = (lighting: boolean): void =>
    settings.apply({ ...DEFAULT_APP_SETTINGS.gameViews, lighting });

  return { setLighting, log };
}

describe('LightingController', () => {
  it('turned off, gives the scene the game’s features with lighting off', () => {
    const gameFeatures = Object.freeze({ lighting: true, other: 1 });
    const scene: Partial<GameScene> = { devVisualFeatures: gameFeatures };
    const { setLighting } = startLighting(scene);
    setLighting(false);

    expect(scene.devVisualFeatures).toEqual({ lighting: false, other: 1 });
  });

  it('turned on again, puts back the game’s own features object', () => {
    const gameFeatures = Object.freeze({ lighting: true });
    const scene: Partial<GameScene> = { devVisualFeatures: gameFeatures };
    const { setLighting } = startLighting(scene);
    setLighting(false);
    setLighting(true);

    expect(scene.devVisualFeatures).toBe(gameFeatures);
  });

  describe('when the scene has no lighting switch', () => {
    it('leaves the scene alone and warns once', () => {
      const scene: Partial<GameScene> = {};
      const { setLighting, log } = startLighting(scene);
      setLighting(false);
      setLighting(true);

      expect(scene.devVisualFeatures).toBeUndefined();
      expect(log.warn).toHaveBeenCalledOnce();
    });
  });
});
