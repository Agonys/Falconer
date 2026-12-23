import { Logger } from '@renderer/utils/Logger';
import type { SocialAction, SocialView } from '@shared/views/Social';

/** The friends and ignored names each slot's own socket was told, and the Social screen's clicks. */
class SocialViews {
  // Whole views, replaced on each update: no deep proxies.
  private views = $state.raw<Record<string, SocialView | null>>({});

  get(slotId: string): SocialView | null {
    return this.views[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:social', ({ slotId, view }) =>
      this.set(slotId, view),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:social-view', { slotId })
      .then((view) => {
        if (view) this.set(slotId, view);
      })
      .catch((error: unknown) => Logger.error('friends not read', error));
  }

  act(slotId: string, action: SocialAction): void {
    window.falconer
      .invoke('game-views:social-action', { slotId, action })
      .catch((error: unknown) => Logger.error('social action not sent', error));
  }

  private set(slotId: string, view: SocialView | null): void {
    this.views = { ...this.views, [slotId]: view };
  }
}

export const socialViews = new SocialViews();
