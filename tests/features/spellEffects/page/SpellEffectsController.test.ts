import { SpellEffectsController } from '@features/spellEffects/page/SpellEffectsController';
import type { GameScene } from '@page/game/GameScene';
import { GameSceneHook } from '@page/game/GameSceneHook';
import { Logger } from '@page/Logger';
import { PageSettings } from '@page/PageSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  for (const level of ['info', 'warn', 'error'] as const) vi.spyOn(Logger, level);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function startSpellEffects(scene: Partial<GameScene>) {
  const prototype = { update: () => undefined };
  const hook = new GameSceneHook();
  hook.attach(prototype);
  const settings = new PageSettings();
  new SpellEffectsController(hook, settings).init();
  Object.assign(scene, { game: { loop: {} } });
  Object.setPrototypeOf(scene, prototype);
  (scene as typeof prototype).update();
  const setOpacity = (spellEffectOpacity: number): void =>
    settings.apply({ ...DEFAULT_APP_SETTINGS.gameViews, spellEffectOpacity });

  return { setOpacity };
}

describe('SpellEffectsController', () => {
  it('gives new spell effects the setting’s alpha', () => {
    const scene: Partial<GameScene> = { spellEffectAlpha: 1 };
    const { setOpacity } = startSpellEffects(scene);
    setOpacity(15);

    expect(scene.spellEffectAlpha).toBe(0.15);
  });

  it('keeps the setting’s alpha when the game’s own option writes another', () => {
    const scene: Partial<GameScene> = { spellEffectAlpha: 1 };
    const { setOpacity } = startSpellEffects(scene);
    setOpacity(0);
    scene.spellEffectAlpha = 0.3;

    expect(scene.spellEffectAlpha).toBe(0);
  });

  describe('when the scene has no spell effect alpha', () => {
    it('leaves the scene alone and warns once', () => {
      const scene: Partial<GameScene> = {};
      startSpellEffects(scene);

      expect(scene.spellEffectAlpha).toBeUndefined();
      expect(Logger.warn).toHaveBeenCalledOnce();
    });
  });
});
