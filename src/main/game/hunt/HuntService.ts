import { answerHuntEntry } from '@core/hunt/answerHuntEntry';
import type { SessionState } from '@core/session/SessionState';
import { cyclopediaCatalog } from '@main/game/CyclopediaCatalog';
import type { InGameSlots } from '@main/game/own/InGameSlots';
import type { PlayingSlots } from '@main/game/own/PlayingSlots';
import type { SlotViews } from '@main/game/own/SlotViews';
import { sendClick } from '@main/game/own/sendClick';
import { Logger } from '@main/logging/Logger';
import type { CyclopediaAnswer } from '@shared/views/Cyclopedia';
import type { HuntAction, HuntEntryAnswer, HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntSummary } from '@shared/views/HuntSummary';
import { createHuntActionMessage } from './createHuntActionMessage';
import { createHuntFavoritesMessage } from './createHuntFavoritesMessage';
import { toHuntEntryView } from './toHuntEntryView';

/** The slot's game page, for a hunt's star in regular mode. */
export interface HuntPages {
  setHuntFavorite(slotId: string, huntId: string, isFavorite: boolean): boolean | Promise<boolean>;
}

/** The hunt catalog, the favourites and the hunt about to start, each click at most one message. */
export class HuntService {
  static readonly buildEntryView = toHuntEntryView;

  static buildFavoritesView(state: SessionState): string[] | null {
    return state.huntFavorites;
  }

  static buildCatalogView(
    state: SessionState,
    previous: HuntSummary[] | null,
  ): HuntSummary[] | null {
    return state.hunts || previous;
  }

  constructor(
    private readonly slots: PlayingSlots & SlotViews & InGameSlots,
    private readonly pages: HuntPages,
  ) {}

  catalogOf(slotId: string): HuntSummary[] | null {
    return this.slots.viewOf(slotId, 'huntCatalog');
  }

  favoritesOf(slotId: string): string[] | null {
    return this.slots.viewOf(slotId, 'huntFavorites');
  }

  entryViewOf(slotId: string): HuntEntryView | null {
    return this.slots.viewOf(slotId, 'huntEntry');
  }

  /**
   * The player opened a hunt: the Cyclopedia and the prices, or, while the app has no Cyclopedia,
   * one `cyclopedia-request` from the slot's character in the game.
   */
  requestCyclopedia(slotId: string): CyclopediaAnswer {
    const cyclopedia = cyclopediaCatalog.get();
    const { values, requirements } = cyclopediaCatalog;
    if (cyclopedia) return { cyclopedia, values, requirements, isAsked: false };

    const isAsked = this.slots.sendWhileInGame(slotId, { type: 'cyclopedia-request' });

    return { cyclopedia: null, values, requirements, isAsked };
  }

  /** The click on a hunt's star: over our socket when the character plays on it, else its page. */
  setFavorite(slotId: string, huntId: string, isFavorite: boolean): boolean | Promise<boolean> {
    const playing = this.slots.playing(slotId);
    if (!playing) return this.pages.setHuntFavorite(slotId, huntId, isFavorite);

    const { state } = playing;
    const message = createHuntFavoritesMessage(state.huntFavorites, huntId, isFavorite);
    if (!message || !playing.send(message)) return false;

    // The game takes the choice as made and may not send it back: the next click builds on it.
    state.huntFavorites = message.huntIds;
    playing.changed();

    return true;
  }

  /** The click on a hunt's button: one `start-hunt`, `change-hunt` or `leave-hunt`. */
  act(slotId: string, huntId: string, tier: number, action: HuntAction): void {
    const views = this.slots.playing(slotId)?.views;
    const hunt = views?.viewOf('huntCatalog')?.find(({ id }) => id === huntId);
    const huntEntry = views?.viewOf('huntEntry');
    if (!huntEntry || !hunt) return;

    const message = createHuntActionMessage(huntEntry, hunt, tier, action);
    if (message) sendClick(this.slots, slotId, message);
    else
      Logger.info(`${slotId}: ${action} ${huntId} not sent, the character isn't as it was clicked`);
  }

  /** The click on a notice about a hunt or a party: at most one message. */
  answerEntry(slotId: string, answer: HuntEntryAnswer): void {
    const playing = this.slots.playing(slotId);
    const answered = playing && answerHuntEntry(playing.state.huntEntry, answer);
    if (!playing || !answered) return;
    if (answered.message && !playing.send(answered.message)) return;

    playing.state.huntEntry = answered.entry;
    playing.changed();
  }
}
