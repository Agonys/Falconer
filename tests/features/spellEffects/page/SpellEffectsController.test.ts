import { SpellEffectsController } from '@features/spellEffects/page/SpellEffectsController';
import type { GameScene } from '@page/game/GameScene';
import { GameSceneHook } from '@page/game/GameSceneHook';
import { PageSettings } from '@page/PageSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { describe, expect, it, vi } from 'vitest';

function startSpellEffects(scene: Partial<GameScene>) {
  const prototype = { update: () => undefined };
  const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const hook = new GameSceneHook(log);
  hook.attach(prototype);
  const settings = new PageSettings();
  new SpellEffectsController(hook, settings, log).init();
  Object.assign(scene, { game: { loop: {} } });
  Object.setPrototypeOf(scene, prototype);
  (scene as typeof prototype).update();
  const setOpacity = (spellEffectOpacity: number): void =>
    settings.apply({ ...DEFAULT_APP_SETTINGS.gameViews, spellEffectOpacity });

  return { setOpacity, log };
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
      const { log } = startSpellEffects(scene);

      expect(scene.spellEffectAlpha).toBeUndefined();
      expect(log.warn).toHaveBeenCalledOnce();
    });
  });
});
