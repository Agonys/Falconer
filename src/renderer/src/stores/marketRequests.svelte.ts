import { marketClicks } from '@renderer/clicks/marketClicks';
import { isMarketAnswered } from '@renderer/screens/market/isMarketAnswered';
import type { MarketAction } from '@shared/views/Market';
import { ownConnections } from './ownConnections.svelte';
import { ownViews } from './ownViews.svelte';

/** How long the spinner waits for an answer before it offers to ask again. */
export const ANSWER_WAIT_MS = 10_000;

export type MarketRequestState = 'waiting' | 'unanswered';

interface Request {
  action: MarketAction;
  state: MarketRequestState;
  timer: ReturnType<typeof setTimeout>;
}

function keyOf(action: MarketAction): string {
  return action.type === 'browse' ? `${action.type}:${action.itemId}` : action.type;
}

/**
 * The Market's reads on their way, by slot: what one asked, by a click or by the screen itself,
 * the screen doesn't ask again. An answer, or the connection leaving the game, forgets it.
 */
class MarketRequests {
  // Replaced on every change: no deep proxies.
  private requests = $state.raw<Record<string, Record<string, Request>>>({});

  /**
   * Follows the answers and the connections. Not in a constructor: `ownConnections` reaches back
   * here through the workspace, so it may not be there yet.
   */
  follow(): () => void {
    for (const name of ['market', 'marketCatalog', 'traders'] as const) {
      ownViews.onTold(name, (slotId) => this.settle(slotId));
    }

    return ownConnections.onStatus(({ slotId, state }) => {
      if (state !== 'in-game') this.forget(slotId);
    });
  }

  /** What the screen lacks: sent only if it isn't on its way already, or given up on. */
  ask(slotId: string, action: MarketAction): void {
    if (!this.requests[slotId]?.[keyOf(action)]) this.send(slotId, action);
  }

  /** The player's click: sent each time. Nothing while the character isn't in the game. */
  send(slotId: string, action: MarketAction): void {
    if (ownConnections.statuses[slotId]?.state !== 'in-game') return;

    const key = keyOf(action);
    clearTimeout(this.requests[slotId]?.[key]?.timer);
    const timer = setTimeout(() => this.giveUp(slotId, key), ANSWER_WAIT_MS);
    this.put(slotId, { ...this.requests[slotId], [key]: { action, state: 'waiting', timer } });
    marketClicks.act(slotId, action);
  }

  stateOf(slotId: string, action: MarketAction): MarketRequestState | null {
    return this.requests[slotId]?.[keyOf(action)]?.state ?? null;
  }

  private giveUp(slotId: string, key: string): void {
    const request = this.requests[slotId]?.[key];
    if (!request) return;

    this.put(slotId, { ...this.requests[slotId], [key]: { ...request, state: 'unanswered' } });
  }

  /** Drops the requests whose answer is here. */
  private settle(slotId: string): void {
    const answers = {
      market: ownViews.get(slotId, 'market'),
      catalog: ownViews.get(slotId, 'marketCatalog'),
      traders: ownViews.get(slotId, 'traders'),
    };
    const entries = Object.entries(this.requests[slotId] ?? {});
    const open = entries.filter(([, { action, timer }]) => {
      const isAnswered = isMarketAnswered(action, answers);
      if (isAnswered) clearTimeout(timer);

      return !isAnswered;
    });
    if (open.length < entries.length) this.put(slotId, Object.fromEntries(open));
  }

  private forget(slotId: string): void {
    for (const { timer } of Object.values(this.requests[slotId] ?? {})) clearTimeout(timer);
    if (this.requests[slotId]) this.put(slotId, {});
  }

  private put(slotId: string, requests: Record<string, Request>): void {
    this.requests = { ...this.requests, [slotId]: requests };
  }
}

export const marketRequests = new MarketRequests();
