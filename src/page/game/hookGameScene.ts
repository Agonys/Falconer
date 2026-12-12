import type { PageLog } from '@page/log';
import type { GameSceneHook, ScenePrototype } from './GameSceneHook';
import { getLoadedChunkUrls, importChunk } from './gameChunks';

/** Methods only the world scene's class has: how it is found, since its name changes. */
const SCENE_METHODS = ['showSayById', 'queueMergedFloat', 'showFloatingText'];

const RETRY_MS = 2000;
/** About 10 minutes: then a warning, and the search goes on slower. */
const WARN_AFTER_ATTEMPTS = 300;
const SLOW_RETRY_MS = 10_000;

function getScenePrototype(exported: unknown): ScenePrototype | null {
  if (typeof exported !== 'function') return null;

  const prototype: unknown = exported.prototype;
  if (!prototype || typeof prototype !== 'object') return null;

  const isScene = SCENE_METHODS.every(
    (name) => typeof (prototype as ScenePrototype)[name] === 'function',
  );

  return isScene ? (prototype as ScenePrototype) : null;
}

async function findScenePrototype(): Promise<ScenePrototype | null> {
  for (const url of getLoadedChunkUrls()) {
    const chunk = await importChunk(url);
    for (const exported of Object.values(chunk ?? {})) {
      const prototype = getScenePrototype(exported);
      if (prototype) return prototype;
    }
  }

  return null;
}

/**
 * Looks through the page's chunks for the world scene's class until it's there: its chunk may
 * load only once a character enters the game.
 */
export function hookGameScene(hook: GameSceneHook, log: PageLog): void {
  const tryHook = async (attempt: number): Promise<void> => {
    const prototype = await findScenePrototype();
    if (prototype) {
      hook.attach(prototype);
      log.info('game scene found', { attempt });
      return;
    }

    if (attempt === WARN_AFTER_ATTEMPTS) {
      log.warn(
        'game scene not found yet; floating texts, lighting and frame rate stay as the game has them',
      );
    }
    const delayMs = attempt >= WARN_AFTER_ATTEMPTS ? SLOW_RETRY_MS : RETRY_MS;
    setTimeout(() => void tryHook(attempt + 1), delayMs);
  };

  void tryHook(0);
}
