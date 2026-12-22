import { Logger } from '@renderer/utils/Logger';
import type { HuntAction, HuntEntryAnswer, HuntEntryView } from '@shared/views/HuntEntry';

/** The hunt about to start for each slot's own socket, and the player's clicks about it. */
class HuntEntries {
  // Whole views, replaced on each update: no deep proxies.
  private views = $state.raw<Record<string, HuntEntryView | null>>({});

  get(slotId: string): HuntEntryView | null {
    return this.views[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:hunt-entry', ({ slotId, view }) =>
      this.set(slotId, view),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:hunt-entry-view', { slotId })
      .then((view) => {
        if (view) this.set(slotId, view);
      })
      .catch((error: unknown) => Logger.error('hunt entry not read', error));
  }

  act(slotId: string, huntId: string, tier: number, action: HuntAction): void {
    window.falconer
      .invoke('game-views:hunt-action', { slotId, huntId, tier, action })
      .catch((error: unknown) => Logger.error('hunt button not sent', error));
  }

  answer(slotId: string, answer: HuntEntryAnswer): void {
    window.falconer
      .invoke('game-views:hunt-entry-answer', { slotId, answer })
      .catch((error: unknown) => Logger.error('hunt notice not answered', error));
  }

  private set(slotId: string, view: HuntEntryView | null): void {
    this.views = { ...this.views, [slotId]: view };
  }
}

export const huntEntries = new HuntEntries();
