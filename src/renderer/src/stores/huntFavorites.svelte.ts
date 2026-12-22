import { Logger } from '@renderer/utils/Logger';

/** The favourite hunts of each slot's character, and the player's clicks on the stars. */
class HuntFavorites {
  // Whole lists, replaced on each update: no deep proxies.
  private lists = $state.raw<Record<string, string[] | null>>({});

  /** null: the game hasn't said them. */
  get(slotId: string): string[] | null {
    return this.lists[slotId] ?? null;
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:hunt-favorites', ({ slotId, huntIds }) =>
      this.apply(slotId, huntIds),
    );
  }

  /** For a window that loaded again: what main was told before it listened. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:hunt-favorites-view', { slotId })
      .then((huntIds) => {
        if (huntIds) this.apply(slotId, huntIds);
      })
      .catch((error: unknown) => Logger.error('favourite hunts not read', error));
  }

  set(slotId: string, huntId: string, isFavorite: boolean): void {
    window.falconer
      .invoke('game-views:set-hunt-favorite', { slotId, huntId, isFavorite })
      .catch((error: unknown) => Logger.error('favourite hunt not sent', error));
  }

  private apply(slotId: string, huntIds: string[] | null): void {
    this.lists = { ...this.lists, [slotId]: huntIds };
  }
}

export const huntFavorites = new HuntFavorites();
