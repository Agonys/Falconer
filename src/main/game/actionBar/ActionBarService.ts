import { getActionId } from '@core/actionBar/getActionId';
import type { SessionState } from '@core/session/SessionState';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import type { SlotSiteAccess } from '@main/game/own/SlotSiteAccess';
import type { SlotViews } from '@main/game/own/SlotViews';
import { sendClick } from '@main/game/own/sendClick';
import { Logger } from '@main/logging/Logger';
import { isActionLocked } from '@shared/actionBar/isActionLocked';
import type {
  ActionBarEdit,
  ActionBarOrder,
  ActionBarView,
  ActionCatalog,
  ActionSetClick,
  Cooldowns,
} from '@shared/views/ActionBar';
import { actionCatalogReader } from './ActionCatalogReader';
import { createActionBarMessage } from './createActionBarMessage';
import { createActionSetMessage } from './createActionSetMessage';
import { createImportActionBarMessage } from './createImportActionBarMessage';
import { toActionBarView } from './toActionBarView';

/** The action bar's views and the skill window's clicks, each at most one message. */
export class ActionBarService {
  static readonly buildView = toActionBarView;

  static buildCooldownsView(
    { cooldowns }: SessionState,
    previous: Cooldowns | null,
  ): Cooldowns | null {
    const isNothingYet = !previous && Object.keys(cooldowns.groups).length === 0;

    return isNothingYet ? previous : cooldowns;
  }

  constructor(
    private readonly slots: PlayingSlots & SlotViews,
    private readonly sites: SlotSiteAccess,
  ) {}

  viewOf(slotId: string): ActionBarView | null {
    return this.slots.viewOf(slotId, 'actionBar');
  }

  /** The kinds of actions, from the game's scripts; null when they can't be read. */
  async catalogOf(slotId: string): Promise<ActionCatalog | null> {
    const site = this.sites.openSite(slotId) ?? this.sites.lastSite(slotId);

    return site ? actionCatalogReader.read(site.fetchText) : null;
  }

  /** The player's click in the skill window: at most one `set-action-slot`. */
  edit(slotId: string, edit: ActionBarEdit): void {
    const bar = this.slots.playing(slotId)?.state.actionBar ?? null;
    const message = createActionBarMessage(bar, edit);
    if (message) sendClick(this.slots, slotId, message);
    else Logger.info(`${slotId}: action slot not sent, the bar isn't as it was clicked`);
  }

  /** The player's click on an action set: at most one message. */
  clickSet(slotId: string, click: ActionSetClick): void {
    const state = this.slots.playing(slotId)?.state;
    const message = state
      ? createActionSetMessage(state.actionBar, state.actionBarSets, click)
      : null;
    if (message) sendClick(this.slots, slotId, message);
    else Logger.info(`${slotId}: action set not sent, the sets aren't as they were clicked`);
  }

  /**
   * The player's click on "Save order": at most one `import-action-bar`. Not sent while a rule
   * of the bar isn't known to be usable: the server leaves those out of an imported set.
   */
  async saveOrder(slotId: string, order: ActionBarOrder): Promise<boolean> {
    // Taken at the click: a connection replaced while the catalog is read gets nothing.
    const playing = this.slots.playing(slotId);
    const catalog = await this.catalogOf(slotId);
    const state = playing?.state;
    const view = playing?.views.viewOf('actionBar');
    const isEveryRuleUsable = view?.slots.every((rule) => {
      if (!rule) return true;

      const action = catalog?.actions.find(({ id }) => id === getActionId(rule));

      return action !== undefined && !isActionLocked(action, view.player);
    });
    const message =
      state && isEveryRuleUsable
        ? createImportActionBarMessage(
            state.actionBar,
            state.actionBarSets?.names[state.actionBarSets.active] ?? null,
            state.battleStance,
            order,
          )
        : null;
    if (playing && message) return playing.send(message);

    Logger.info(`${slotId}: action order not sent, the bar can't be saved as it was clicked`);

    return false;
  }
}
