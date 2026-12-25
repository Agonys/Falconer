import { Logger } from '@renderer/utils/Logger';
import type { ActionChange, SavedAction } from '@shared/views/ActionBar';

/** The skill window's saved actions, as main keeps them. */
class SavedActionsStore {
  // Replaced whole on each answer: no deep proxies.
  list = $state.raw<SavedAction[]>([]);

  load(): void {
    this.follow(window.falconer.invoke('shell:saved-actions', null));
  }

  add(change: ActionChange): void {
    this.follow(window.falconer.invoke('shell:save-action', { change }));
  }

  remove(key: string): void {
    this.follow(window.falconer.invoke('shell:remove-saved-action', { key }));
  }

  private follow(answer: Promise<SavedAction[]>): void {
    answer
      .then((list) => {
        this.list = list;
      })
      .catch((error: unknown) => Logger.error('saved actions not read or written', error));
  }
}

export const savedActions = new SavedActionsStore();
