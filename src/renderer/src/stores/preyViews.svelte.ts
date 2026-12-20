import { Logger } from '@renderer/utils/Logger';
import type { PreyView } from '@shared/views/Prey';

/** The prey and gold each slot's own socket was told, and the Prey screen's two actions. */
class PreyViews {
  // Whole views, replaced on each update: no deep proxies.
  private views = $state.raw<Record<string, PreyView | null>>({});

  get(slotId: string): PreyView | null {
    return this.views[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:prey', ({ slotId, view }) =>
      this.set(slotId, view),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:prey-view', { slotId })
      .then((view) => {
        if (view) this.set(slotId, view);
      })
      .catch((error: unknown) => Logger.error('prey not read', error));
  }

  pick(slotId: string, slot: number, index: number): void {
    window.falconer
      .invoke('game-views:prey-pick', { slotId, slot, index })
      .catch((error: unknown) => Logger.error('prey not picked', error));
  }

  reroll(slotId: string, slot: number): void {
    window.falconer
      .invoke('game-views:prey-reroll', { slotId, slot })
      .catch((error: unknown) => Logger.error('prey list not rerolled', error));
  }

  private set(slotId: string, view: PreyView | null): void {
    this.views = { ...this.views, [slotId]: view };
  }
}

export const preyViews = new PreyViews();
