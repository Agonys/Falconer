import { log, type PageLog } from '@page/log';
import type { GameState } from './GameState';

type Dispatch = (this: GameState, message: unknown) => unknown;
type InstanceListener = (gameState: GameState) => void;

export interface GameStatePrototype {
  dispatch: Dispatch;
}

/**
 * The game's state service. The game keeps no global reference to it, so its `dispatch` (every
 * server message goes through it) hands over `this`. See docs/page-tweaks.md, "Game state".
 */
export class GameStateHook {
  private gameState: GameState | null = null;

  private isAttached = false;

  private readonly listeners: InstanceListener[] = [];

  constructor(private readonly log: PageLog) {}

  get instance(): GameState | null {
    return this.gameState;
  }

  /** Now if it's known, and again whenever the game makes a new one. */
  onInstance(listener: InstanceListener): void {
    this.listeners.push(listener);
    if (this.gameState) listener(this.gameState);
  }

  attach(prototype: GameStatePrototype): void {
    if (this.isAttached) return;

    this.isAttached = true;
    const dispatch = prototype.dispatch;
    const setInstance = (gameState: GameState): void => this.setInstance(gameState);
    prototype.dispatch = function dispatchWatched(this: GameState, message: unknown) {
      setInstance(this);

      return dispatch.call(this, message);
    };
  }

  private setInstance(gameState: GameState): void {
    if (this.gameState === gameState) return;

    this.gameState = gameState;
    // The listeners run inside the game's own call: a tweak that fails must not break it.
    for (const listener of this.listeners) {
      try {
        listener(gameState);
      } catch (error) {
        this.log.error('a tweak failed on the new game state', error);
      }
    }
  }
}

export const gameState = new GameStateHook(log);
