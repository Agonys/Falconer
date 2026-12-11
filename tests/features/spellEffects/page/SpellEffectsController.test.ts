import { SpellEffectsController } from '@features/spellEffects/page/SpellEffectsController';
import type { GameState } from '@page/game/GameState';
import { GameStateHook } from '@page/game/GameStateHook';
import { PageSettings } from '@page/PageSettings';
import { DEFAULT_APP_SETTINGS, type SpellEffectOpacity } from '@shared/settings/AppSettings';
import { describe, expect, it, vi } from 'vitest';

function createGameState(percent = 100) {
  let current = percent;

  return {
    spellEffectOpacity: () => current,
    setSpellEffectOpacity: vi.fn((next: number) => {
      current = next;
    }),
  };
}

function startSpellEffects(gameState: GameState) {
  const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const prototype = { dispatch: () => undefined };
  const hook = new GameStateHook(log);
  hook.attach(prototype);
  const settings = new PageSettings();
  new SpellEffectsController(hook, settings, log).init();
  Object.setPrototypeOf(gameState, prototype);
  (gameState as typeof prototype).dispatch();
  const setOpacity = (spellEffectOpacity: SpellEffectOpacity): void =>
    settings.apply({ ...DEFAULT_APP_SETTINGS.gameViews, spellEffectOpacity });

  return { setOpacity, log };
}

describe('SpellEffectsController', () => {
  it('sets the game’s own option to the chosen opacity', () => {
    const gameState = createGameState();
    const { setOpacity } = startSpellEffects(gameState);
    setOpacity(50);

    expect(gameState.setSpellEffectOpacity).toHaveBeenCalledWith(50);
  });

  it('leaves the game’s option alone on "Game"', () => {
    const gameState = createGameState(70);
    const { setOpacity } = startSpellEffects(gameState);
    setOpacity(0);

    expect(gameState.setSpellEffectOpacity).not.toHaveBeenCalled();
  });

  it('sets nothing when the game already has that opacity', () => {
    const gameState = createGameState(30);
    const { setOpacity } = startSpellEffects(gameState);
    setOpacity(30);

    expect(gameState.setSpellEffectOpacity).not.toHaveBeenCalled();
  });

  describe('when the game has no such option', () => {
    it('warns once', () => {
      const { setOpacity, log } = startSpellEffects({});
      setOpacity(50);
      setOpacity(30);

      expect(log.warn).toHaveBeenCalledOnce();
    });
  });
});
