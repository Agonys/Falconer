import { Logger } from '@renderer/utils/Logger';
import type {
  ActionBarEdit,
  ActionBarOrder,
  ActionBarView,
  ActionCatalog,
  ActionSetClick,
  Cooldowns,
} from '@shared/views/ActionBar';

/** The action bar each slot's own socket was told, and the skill window's clicks. */
class ActionBars {
  // Whole values, replaced on each update: no deep proxies.
  private views = $state.raw<Record<string, ActionBarView | null>>({});
  private cooling = $state.raw<Record<string, Cooldowns | null>>({});
  private catalogRead = $state.raw<ActionCatalog | null>(null);
  private isAskingCatalog = $state(false);

  get(slotId: string): ActionBarView | null {
    return this.views[slotId] ?? null;
  }

  cooldownsOf(slotId: string): Cooldowns | null {
    return this.cooling[slotId] ?? null;
  }

  /** null until read, or when it can't be. */
  get catalog(): ActionCatalog | null {
    return this.catalogRead;
  }

  get isReadingCatalog(): boolean {
    return this.isAskingCatalog;
  }

  follow(): () => void {
    const stopBar = window.falconer.subscribe('game-views:action-bar', ({ slotId, view }) =>
      this.set(slotId, view),
    );
    const stopCooldowns = window.falconer.subscribe(
      'game-views:cooldowns',
      ({ slotId, cooldowns }) => {
        this.cooling = { ...this.cooling, [slotId]: cooldowns };
      },
    );

    return () => {
      stopBar();
      stopCooldowns();
    };
  }

  /** For a skill window that opens: what main has, and the game's lists. */
  load(slotId: string): void {
    window.falconer
      .invoke('game-views:action-bar-view', { slotId })
      .then((view) => this.set(slotId, view))
      .catch((error: unknown) => Logger.error('action bar not read', error));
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

  /** One click on the sets: at most one message. */
  clickSet(slotId: string, click: ActionSetClick): void {
    window.falconer
      .invoke('game-views:action-set', { slotId, click })
      .catch((error: unknown) => Logger.error('action set not sent', error));
  }

  private set(slotId: string, view: ActionBarView | null): void {
    this.views = { ...this.views, [slotId]: view };
  }
}

export const actionBars = new ActionBars();
