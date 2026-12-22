import { Logger } from '@page/Logger';
import { getLoadedChunkUrls, importChunk } from './gameChunks';

/** A trade window tab, as the game names them. */
export type TradeTab = 'store' | 'npc' | 'valuables' | 'auction';

/** An item in the inventory, as the game keeps it (only what the tweaks read). */
export interface GameItem {
  itemId: number;
}

/** The game's inventory: the backpack, the satchel and what's worn. */
export interface GameInventory {
  slots?: (GameItem | null)[];
  satchel?: (GameItem | null)[];
  equipment?: Record<string, GameItem | null | undefined>;
}

/** Each item's choice in its menu → Analyzer value (`npc` when never set). */
export interface AnalyzerValue {
  mode: 'npc' | 'auction' | 'custom';
  value?: number;
}

/** What the tweaks call on the game's state: only the game's own methods and signals. */
export interface GameState {
  /** Opens the trade window on a tab; sends one message if the tab isn't loaded yet. */
  selectTradeTab(tab: TradeTab): void;
  /** The Friends List menu's "Invite to party"; sends one message. */
  partyInviteByName?(name: string): void;
  /** The loot choices' own methods, each one message (`sendLootMessage`). */
  setAutoLootDisabledItemIds?(itemIds: Set<number>): void;
  configureQuickSellItem?(itemId: number, enabled: boolean, destination?: string): void;
  importLootConfig?(entries: unknown[], scope?: unknown): void;
  setHuntFavorite?(huntId: string, isFavorite: boolean): void;
  inventory?: () => GameInventory | null;
  /** What the NPCs pay, by item id. */
  npcSellPrices?: () => ReadonlyMap<number, number>;
  analyzerValues?: () => ReadonlyMap<number, AnalyzerValue>;
}

type StatePrototype = GameState & {
  dispatch: (...args: unknown[]) => unknown;
  [HOOKED]?: boolean;
};

const HOOKED = Symbol('falconer.gameStateHooked');
/** Methods only the game's state class has: how it is found, since its name changes. */
const STATE_METHODS = ['dispatch', 'configureQuickSellItem', 'selectTradeTab'] as const;
const RETRY_MS = 2000;
const MAX_ATTEMPTS = 300;

function getStatePrototype(exported: unknown): StatePrototype | null {
  if (typeof exported !== 'function') return null;

  const prototype: unknown = exported.prototype;
  if (!prototype || typeof prototype !== 'object') return null;

  const record = prototype as Record<string, unknown>;
  const isState = STATE_METHODS.every((name) => typeof record[name] === 'function');

  return isState ? (prototype as StatePrototype) : null;
}

/**
 * The game's live state object, as Multiview finds it (`hookGameState`): its class is found by
 * its methods, and its `dispatch`, which runs for every server message, tells which instance is
 * the live one. Nothing is sent from here.
 */
export class GameStateHook {
  private state: GameState | null = null;

  get instance(): GameState | null {
    return this.state;
  }

  attach(prototype: StatePrototype): void {
    if (prototype[HOOKED]) return;

    prototype[HOOKED] = true;
    const dispatch = prototype.dispatch;
    const hook = this;
    prototype.dispatch = function (this: GameState, ...args: unknown[]) {
      hook.state = this;
      return dispatch.apply(this, args);
    };
  }

  /** Looks through the page's chunks until the state's class is there. */
  find(): void {
    const tryFind = async (attempt: number): Promise<void> => {
      for (const url of getLoadedChunkUrls()) {
        const chunk = await importChunk(url);
        for (const exported of Object.values(chunk ?? {})) {
          const prototype = getStatePrototype(exported);
          if (!prototype) continue;

          this.attach(prototype);
          Logger.info('game state found', { attempt });
          return;
        }
      }

      if (attempt >= MAX_ATTEMPTS) {
        Logger.warn('game state not found: NPC Shop and Auction buttons stay hidden');
        return;
      }
      setTimeout(() => void tryFind(attempt + 1), RETRY_MS);
    };

    void tryFind(0);
  }
}

export const gameState = new GameStateHook();
