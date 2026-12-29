import { Logger } from '@renderer/utils/Logger';
import { OWN_VIEW_NAMES } from '@shared/views/isOwnViewName';
import type { OwnViewName, OwnViews } from '@shared/views/OwnViews';
import { SlotViewRecord } from './SlotViewRecord.svelte';

type ToldListener = (slotId: string) => void;

/**
 * What each slot's own socket was told, by view, kept while the app runs: a screen opened again
 * draws at once.
 */
class OwnViewStore {
  private readonly records = new Map(
    Object.keys(OWN_VIEW_NAMES).map((name) => [name, new SlotViewRecord<unknown>()]),
  );
  private readonly listeners = new Map<OwnViewName, Set<ToldListener>>();

  get<Name extends OwnViewName>(slotId: string, name: Name): OwnViews[Name] | null {
    return this.recordOf(name).get(slotId);
  }

  follow(): () => void {
    return window.falconer.subscribe('game-views:own-view', ({ slotId, name, view }) =>
      this.set(slotId, name, view),
    );
  }

  /** For a screen that opens or a window that loaded again: what main was told before. */
  load(slotId: string, name: OwnViewName): void {
    window.falconer
      .invoke('game-views:read-own-view', { slotId, name })
      .then((view) => {
        if (view) this.set(slotId, name, view);
      })
      .catch((error: unknown) => Logger.error(`view ${name} not read`, error));
  }

  /** Called each time the view is set, for what another store keeps beside it. Returns the stop. */
  onTold(name: OwnViewName, listener: ToldListener): () => void {
    const listeners = this.listeners.get(name) ?? new Set<ToldListener>();
    this.listeners.set(name, listeners.add(listener));

    return () => {
      listeners.delete(listener);
    };
  }

  private set(slotId: string, name: OwnViewName, view: OwnViews[OwnViewName] | null): void {
    this.recordOf(name).set(slotId, view);
    for (const listener of this.listeners.get(name) ?? []) listener(slotId);
  }

  /** There is a record for every name, and `set` only gets a view with its own name. */
  private recordOf<Name extends OwnViewName>(name: Name): SlotViewRecord<OwnViews[Name]> {
    return this.records.get(name) as SlotViewRecord<OwnViews[Name]>;
  }
}

export const ownViews = new OwnViewStore();
