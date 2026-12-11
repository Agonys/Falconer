import type { PageLog } from '@page/log';
import type { GameStateHook, GameStatePrototype } from './GameStateHook';
import { getLoadedChunkUrls, importChunk } from './gameChunks';

/** Methods only the game state's class has: how it is found, since its name changes. */
const GAME_STATE_METHODS = ['configureQuickSellItem', 'dispatch'];

const RETRY_MS = 2000;
/** About a minute: the class is in the game page's first chunks, or not there at all. */
const MAX_ATTEMPTS = 30;

function getGameStatePrototype(exported: unknown): GameStatePrototype | null {
  if (typeof exported !== 'function') return null;

  const prototype: unknown = exported.prototype;
  if (!prototype || typeof prototype !== 'object') return null;

  const isGameState = GAME_STATE_METHODS.every(
    (name) => typeof (prototype as Record<string, unknown>)[name] === 'function',
  );

  return isGameState ? (prototype as GameStatePrototype) : null;
}

async function findGameStatePrototype(): Promise<GameStatePrototype | null> {
  for (const url of getLoadedChunkUrls()) {
    const chunk = await importChunk(url);
    for (const exported of Object.values(chunk ?? {})) {
      const prototype = getGameStatePrototype(exported);
      if (prototype) return prototype;
    }
  }

  return null;
}

/** Looks through the page's chunks for the game state's class for about a minute. */
export function hookGameState(hook: GameStateHook, log: PageLog): void {
  const tryHook = async (attempt: number): Promise<void> => {
    const prototype = await findGameStatePrototype();
    if (prototype) {
      hook.attach(prototype);
      log.info('game state found', { attempt });
      return;
    }

    if (attempt >= MAX_ATTEMPTS) {
      log.info('no game state on this page; spell effects stay as the game has them');
      return;
    }
    setTimeout(() => void tryHook(attempt + 1), RETRY_MS);
  };

  void tryHook(0);
}
