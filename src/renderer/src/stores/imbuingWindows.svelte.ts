import { imbuingClicks } from '@renderer/clicks/imbuingClicks';
import { screenHistory } from '@renderer/navigation/ScreenHistory';
import type { ImbuingAction } from '@shared/views/Imbuing';
import { marketPages } from './marketPages.svelte';
import { ownConnections } from './ownConnections.svelte';
import { ownViews } from './ownViews.svelte';
import { workspace } from './workspace.svelte';

/** How long a click waits for the shrine's answer before the window takes clicks again. */
export const IMBUING_WAIT_MS = 10_000;

/** What the window shows: kept while it is hidden, so Back finds it as it was left. */
export interface ImbuingWindow {
  isOpen: boolean;
  step: 'items' | 'list' | 'bill';
  /** The item's own id, wherever it lies now; null: none picked. */
  itemUid: number | null;
  slot: number;
  tier: number;
  /** An imbuement's line, its id without the tier (`void`). */
  line: string | null;
  durationMultiplier: number;
  useGoldTokens: boolean;
  protect: boolean;
  /** The click that is asked about before it is sent. */
  confirming: 'apply' | 'clear' | null;
  /** The shrine's answers when the last click went; null: nothing is awaited. */
  waitingFor: number | null;
  /** The last result's number when it went: a refusal may bring no shrine. */
  resultAtSend: number;
  isUnanswered: boolean;
  /** The last result's number when the window opened: older ones aren't shown. */
  resultsSeen: number;
}

function createWindow(): ImbuingWindow {
  return {
    isOpen: false,
    step: 'items',
    itemUid: null,
    slot: 0,
    tier: 1,
    line: null,
    durationMultiplier: 1,
    useGoldTokens: false,
    protect: false,
    confirming: null,
    waitingFor: null,
    resultAtSend: 0,
    isUnanswered: false,
    resultsSeen: 0,
  };
}

/** Each character's imbuement shrine window. */
class ImbuingWindows {
  private windows = $state<Record<string, ImbuingWindow>>({});
  private readonly timers: Record<string, ReturnType<typeof setTimeout>> = {};

  get(characterId: string): ImbuingWindow | null {
    return this.windows[characterId] ?? null;
  }

  isOpen(characterId: string): boolean {
    return this.windows[characterId]?.isOpen ?? false;
  }

  reset(characterId: string): void {
    clearTimeout(this.timers[characterId]);
    delete this.windows[characterId];
  }

  /** The player's click that opens it, on the items or on one item's slot: one `open`. */
  open(characterId: string, slotId: string, item?: { uid: number; slot: number }): void {
    const window = this.ensure(characterId);
    window.step = item ? 'list' : 'items';
    if (item) this.pickSlot(characterId, item.uid, item.slot);
    this.restore(characterId, slotId);
    workspace.openView(characterId, 'character');
  }

  /** Shown as it was left, for Back and Forward: one `open`. */
  restore(characterId: string, slotId: string): void {
    const window = this.ensure(characterId);
    window.isOpen = true;
    window.confirming = null;
    window.resultsSeen = ownViews.get(slotId, 'imbuing')?.result?.number ?? 0;
    this.send(characterId, slotId, { type: 'open' });
  }

  /** The screen went away: nothing is sent, the choices stay. */
  hide(characterId: string): void {
    const window = this.windows[characterId];
    if (!window) return;

    window.isOpen = false;
    window.confirming = null;
  }

  /** The player's close: no step of its own when the window was one step from here. */
  close(characterId: string): void {
    this.hide(characterId);
    screenHistory.leave(characterId, { viewId: 'character', isImbuing: false });
  }

  change(characterId: string, choices: Partial<ImbuingWindow>): void {
    Object.assign(this.ensure(characterId), choices);
  }

  pickSlot(characterId: string, uid: number, slot: number): void {
    const window = this.ensure(characterId);
    if (window.itemUid !== uid) window.line = null;
    window.itemUid = uid;
    window.slot = slot;
    if (window.step === 'items') window.step = 'list';
  }

  /**
   * A click that asks the game for something. Nothing while the character isn't in it, nor
   * outside the city: the server would answer nothing.
   */
  send(characterId: string, slotId: string, action: ImbuingAction): void {
    if (ownConnections.statuses[slotId]?.state !== 'in-game') return;

    const window = this.ensure(characterId);
    clearTimeout(this.timers[characterId]);
    window.isUnanswered = false;
    if (!workspace.inGame[slotId]?.isInCity) {
      window.waitingFor = null;

      return;
    }

    const view = ownViews.get(slotId, 'imbuing');
    window.waitingFor = view?.answers ?? 0;
    window.resultAtSend = view?.result?.number ?? 0;
    this.timers[characterId] = setTimeout(() => this.giveUp(characterId), IMBUING_WAIT_MS);
    imbuingClicks.act(slotId, action);
  }

  /** A material's "Market": the Market screen on that item. */
  showInMarket(characterId: string, slotId: string, itemId: number): void {
    marketPages.showItem(characterId, itemId);
    this.openMarket(characterId, slotId);
  }

  /** The gold token's: the Valuables trader sells it. */
  showAtTraders(characterId: string, slotId: string, search: string): void {
    marketPages.showTraders(characterId, search);
    this.openMarket(characterId, slotId);
  }

  private openMarket(characterId: string, slotId: string): void {
    marketPages.load(characterId, slotId);
    workspace.openView(characterId, 'market');
  }

  private giveUp(characterId: string): void {
    const window = this.windows[characterId];
    if (window) window.isUnanswered = true;
  }

  private ensure(characterId: string): ImbuingWindow {
    this.windows[characterId] ??= createWindow();

    return this.windows[characterId];
  }
}

export const imbuingWindows = new ImbuingWindows();
