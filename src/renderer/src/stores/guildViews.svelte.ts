import { Logger } from '@renderer/utils/Logger';
import type { GuildAction, GuildView } from '@shared/views/Guild';

/** The guild each slot's own socket was told, and the Guild screen's clicks. */
class GuildViews {
  // Whole views, replaced on each update: no deep proxies.
  private views = $state.raw<Record<string, GuildView | null>>({});

  get(slotId: string): GuildView | null {
    return this.views[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:guild', ({ slotId, view }) =>
      this.set(slotId, view),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:guild-view', { slotId })
      .then((view) => {
        if (view) this.set(slotId, view);
      })
      .catch((error: unknown) => Logger.error('guild not read', error));
  }

  /** Whether it was sent: not once the guild or the rank says otherwise. */
  async act(slotId: string, action: GuildAction): Promise<boolean> {
    try {
      return await window.falconer.invoke('game-views:guild-action', { slotId, action });
    } catch (error) {
      Logger.error('guild action not sent', error);

      return false;
    }
  }

  private set(slotId: string, view: GuildView | null): void {
    this.views = { ...this.views, [slotId]: view };
  }
}

export const guildViews = new GuildViews();
