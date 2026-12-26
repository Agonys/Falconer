import { Logger } from '@renderer/utils/Logger';
import type {
  ActionBarEdit,
  ActionBarOrder,
  ActionCatalog,
  ActionSetClick,
} from '@shared/views/ActionBar';
import type { BattleClick } from '@shared/views/Hunting';
import { ownViews } from './ownViews.svelte';

/** The action lists, and the skill window's clicks. */
class ActionBars {
  // Replaced whole: no deep proxies.
  private catalogRead = $state.raw<ActionCatalog | null>(null);
  private isAskingCatalog = $state(false);

  /** null until read, or when it can't be. */
  get catalog(): ActionCatalog | null {
    return this.catalogRead;
  }

  get isReadingCatalog(): boolean {
    return this.isAskingCatalog;
  }

  /** For a skill window that opens: what main has, and the game's lists. */
  load(slotId: string): void {
    ownViews.load(slotId, 'actionBar');
    this.isAskingCatalog = this.catalogRead === null;
    window.falconer
      .invoke('game-views:action-catalog', { slotId })
      .then((catalog) => {
        this.catalogRead = catalog ?? this.catalogRead;
      })
      .catch((error: unknown) => Logger.error('action lists not read', error))
      .finally(() => {
        this.isAskingCatalog = false;
      });
  }

  edit(slotId: string, edit: ActionBarEdit): void {
    window.falconer
      .invoke('game-views:action-bar-edit', { slotId, edit })
      .catch((error: unknown) => Logger.error('action slot not sent', error));
  }

  /** One click of "Save order": at most one message. */
  saveOrder(slotId: string, order: ActionBarOrder): void {
    window.falconer
      .invoke('game-views:action-bar-order', { slotId, order })
      .catch((error: unknown) => Logger.error('action order not sent', error));
  }

  /** One click on the Map's hunting controls: at most one message. */
  clickBattle(slotId: string, click: BattleClick): void {
    window.falconer
      .invoke('game-views:battle-click', { slotId, click })
      .catch((error: unknown) => Logger.error('combat settings not sent', error));
  }

  /** One click on the sets: at most one message. */
  clickSet(slotId: string, click: ActionSetClick): void {
    window.falconer
      .invoke('game-views:action-set', { slotId, click })
      .catch((error: unknown) => Logger.error('action set not sent', error));
  }
}

export const actionBars = new ActionBars();
