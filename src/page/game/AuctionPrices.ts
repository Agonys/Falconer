import type { PageLog } from '@page/log';
import { getLoadedChunkUrls, importChunk } from './gameChunks';

type PriceGetter = (itemId: number) => number | undefined;
type AnyFunction = (...args: never[]) => unknown;

const RETRY_MS = 2000;
const MAX_ATTEMPTS = 300;

function isFunction(exported: unknown): exported is AnyFunction {
  return typeof exported === 'function';
}

/** The map the game fills from `item-values`: `if(e.auction){$.clear();for(…)$.set(…)}`. */
function findPriceMapName(functions: AnyFunction[]): string | null {
  const setterSource = functions
    .map(String)
    .find((source) => source.includes('.auction)') && source.includes('.clear()'));

  return setterSource?.match(/if\(\w+\.auction\)\{([\w$]+)\.clear\(\)/)?.[1] ?? null;
}

/** Its getter, exported next to it: `function f0(e){return $.get(e)}`. */
function findMapGetter(functions: AnyFunction[], mapName: string): PriceGetter | null {
  const escapedName = mapName.replace(/\$/g, '\\$');
  const getterSource = new RegExp(
    `^function\\s*[\\w$]*\\((\\w+)\\)\\{return ${escapedName}\\.get\\(\\1\\)\\}$`,
  );
  const getter = functions.find((candidate) => getterSource.test(String(candidate)));

  return (getter as PriceGetter | undefined) ?? null;
}

/**
 * The game's auction price of each item, as Multiview finds it (`findAuctionPrice`): the game
 * keeps it outside its state, in a chunk's map, found by its code's shape. Read only.
 */
export class AuctionPrices {
  private getter: PriceGetter | null = null;

  get(itemId: number): number | null {
    const price = this.getter?.(itemId);
    return typeof price === 'number' ? price : null;
  }

  find(log: PageLog): void {
    const tryFind = async (attempt: number): Promise<void> => {
      for (const url of getLoadedChunkUrls()) {
        const chunk = await importChunk(url);
        const functions = Object.values(chunk ?? {}).filter(isFunction);
        const mapName = findPriceMapName(functions);
        const getter = mapName ? findMapGetter(functions, mapName) : null;
        if (!getter) continue;

        this.getter = getter;
        log.info('auction prices found', { attempt });
        return;
      }

      if (attempt >= MAX_ATTEMPTS) {
        log.warn('auction prices not found: "Auction Value" items use their NPC price');
        return;
      }
      setTimeout(() => void tryFind(attempt + 1), RETRY_MS);
    };

    void tryFind(0);
  }
}

export const auctionPrices = new AuctionPrices();
