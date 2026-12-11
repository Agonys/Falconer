import type { GameState } from '@page/game/GameState';
import { GameStateHook, type GameStatePrototype } from '@page/game/GameStateHook';
import { describe, expect, it, vi } from 'vitest';

function createGameStateClass() {
  const dispatch = vi.fn(() => 'dispatched');
  const prototype: GameStatePrototype = { dispatch };
  const createGameState = () => Object.create(prototype) as GameState & GameStatePrototype;

  return { prototype, dispatch, createGameState };
}

function createHook() {
  const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };

  return { hook: new GameStateHook(log), log };
}

describe('GameStateHook', () => {
  it('hands over the game state on its first server message, and dispatches it', () => {
    const { prototype, dispatch, createGameState } = createGameStateClass();
    const { hook } = createHook();
    const listener = vi.fn();
    hook.onInstance(listener);
    hook.attach(prototype);
    const gameState = createGameState();
    const result = gameState.dispatch({ type: 'ping' });

    expect(result).toBe('dispatched');
    expect(dispatch).toHaveBeenCalledWith({ type: 'ping' });
    expect(listener).toHaveBeenCalledWith(gameState);
  });

  it('tells the listeners once per game state, not on every message', () => {
    const { prototype, createGameState } = createGameStateClass();
    const { hook } = createHook();
    const listener = vi.fn();
    hook.onInstance(listener);
    hook.attach(prototype);
    const gameState = createGameState();
    gameState.dispatch({});
    gameState.dispatch({});

    expect(listener).toHaveBeenCalledOnce();
  });

  describe('when a listener throws', () => {
    it('logs it, and the message is still dispatched', () => {
      const { prototype, dispatch, createGameState } = createGameStateClass();
      const { hook, log } = createHook();
      hook.onInstance(() => {
        throw new Error('broken tweak');
      });
      hook.attach(prototype);
      createGameState().dispatch({});

      expect(dispatch).toHaveBeenCalledOnce();
      expect(log.error).toHaveBeenCalledOnce();
    });
  });
});
