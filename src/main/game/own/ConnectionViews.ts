import { messageProblems } from '@core/messages/MessageProblems';
import type { SessionState } from '@core/session/SessionState';
import { ActionBarService } from '@main/game/actionBar/ActionBarService';
import type { CharacterReporter } from '@main/game/CharacterReporter';
import { DailyRewardService } from '@main/game/dailyReward/DailyRewardService';
import { LootFeed, type LootFeedEvents } from '@main/game/dispatch/LootFeed';
import { expeditionFamiliesCatalog } from '@main/game/ExpeditionFamiliesCatalog';
import { GuildFeed } from '@main/game/guild/GuildFeed';
import { HuntService } from '@main/game/hunt/HuntService';
import { PreyService } from '@main/game/prey/PreyService';
import { SocialService } from '@main/game/social/SocialService';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import type { ActionBarView, Cooldowns } from '@shared/views/ActionBar';
import type { CharacterSheet } from '@shared/views/CharacterSheet';
import type { DailyRewardChoice } from '@shared/views/DailyReward';
import type { GuildView } from '@shared/views/Guild';
import type { HuntEntryView } from '@shared/views/HuntEntry';
import type { HuntSummary } from '@shared/views/HuntSummary';
import type { PreyView } from '@shared/views/Prey';
import type { MapCreature, MapTerrain } from '@shared/views/SlotMap';
import type { SocialView } from '@shared/views/Social';
import type { MapFeed } from './MapFeed';
import { type ConnectionView, SlotView } from './SlotView';

/**
 * The Character screen's sheet is built and compared at most this often: doing it for every
 * message of a fight blocks the main process. See docs/minimal-mode.md.
 */
const SHEET_CHECK_INTERVAL_MS = 100;

/** What the window is told of one character, by name; each is null before it's known. */
export interface OwnViews {
  /** The daily reward to pick from; null once claimed. */
  dailyReward: DailyRewardChoice[];
  /** The prey and gold, for the Prey screen. */
  prey: PreyView;
  /** The action bar, for the skill window. */
  actionBar: ActionBarView;
  /** What is cooling down, for the Map's skill dock. */
  cooldowns: Cooldowns;
  /** Friends, ignored names and the party, for the Social screen. */
  social: SocialView;
  /** The guild, for the Guild screen. */
  guild: GuildView;
  /** The outfit and inventory, for the Character screen. */
  sheet: CharacterSheet;
  /** The hunt about to start and its questions. */
  huntEntry: HuntEntryView;
  /** The character's favourite hunts. */
  huntFavorites: string[];
  /** The hunt catalog, for the Hunt screen: kept once the socket closed. */
  huntCatalog: HuntSummary[];
}

export type OwnViewName = keyof OwnViews;

export interface ConnectionViewsEvents {
  /** A view changed; null once the socket closed or a newer connection took the slot. */
  onView<Name extends OwnViewName>(slotId: string, name: Name, view: OwnViews[Name] | null): void;
  /** The Map screen's terrain changed (another instance, or none once closed). */
  onMapTerrain(slotId: string, terrain: MapTerrain | null): void;
  onMapCreatures(slotId: string, creatures: MapCreature[]): void;
  /** Where the slot's socket tells its loot choices and hunt catalog. */
  lootEvents(slotId: string): LootFeedEvents;
}

type NamedViews = {
  [Name in OwnViewName]: ConnectionView & { readonly view: OwnViews[Name] | null };
};

/** The named views, and what is told of a connection some other way. */
type AllViews = NamedViews &
  Record<'character' | 'mapTerrain' | 'mapCreatures' | 'loot', ConnectionView>;

/** `huntCatalog` is logged as `view hunt catalog`. */
function toProblemName(name: string): string {
  return `view ${name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}`;
}

/**
 * What one connection tells the window, and what it last told it. A view that throws is logged by
 * its name, and the others are still told.
 */
export class ConnectionViews {
  readonly guild: GuildFeed;
  private reporter: CharacterReporter | null = null;
  private report: ((state: SessionState) => void) | null = null;
  /** Followed and ended in this order. */
  private readonly views: AllViews;

  constructor(
    slotId: string,
    characterName: string,
    events: ConnectionViewsEvents,
    map: Pick<MapFeed, 'end'>,
  ) {
    const tell =
      <Name extends OwnViewName>(name: Name) =>
      (view: OwnViews[Name] | null): void =>
        events.onView(slotId, name, view);
    this.guild = new GuildFeed(characterName, tell('guild'));
    this.views = {
      character: {
        follow: (state) => this.report?.(state),
        end: () => this.reporter?.leave(),
      },
      // The map goes to the window as changes, as it is heard: here it only ends.
      mapTerrain: {
        follow: () => {},
        end: () => map.end(),
      },
      mapCreatures: { follow: () => {}, end: () => events.onMapCreatures(slotId, []) },
      dailyReward: new SlotView(DailyRewardService.buildView, tell('dailyReward')),
      prey: new SlotView(PreyService.buildView, tell('prey')),
      actionBar: new SlotView(ActionBarService.buildView, tell('actionBar')),
      cooldowns: new SlotView(ActionBarService.buildCooldownsView, tell('cooldowns')),
      social: new SlotView(SocialService.buildView, tell('social')),
      guild: this.guild,
      loot: new LootFeed(events.lootEvents(slotId)),
      sheet: new SlotView(
        (state, sent) => toCharacterSheet(state, sent, expeditionFamiliesCatalog.get()),
        tell('sheet'),
        { throttle: { intervalMs: SHEET_CHECK_INTERVAL_MS, problemName: 'view sheet' } },
      ),
      huntEntry: new SlotView(HuntService.buildEntryView, tell('huntEntry')),
      huntFavorites: new SlotView(HuntService.buildFavoritesView, tell('huntFavorites')),
      huntCatalog: new SlotView(HuntService.buildCatalogView, tell('huntCatalog'), {
        isKept: true,
      }),
    };
  }

  /** The socket's character: told from its next session on. */
  followCharacter(reporter: CharacterReporter): void {
    this.reporter = reporter;
    this.report = reporter.followSession();
  }

  viewOf<Name extends OwnViewName>(name: Name): OwnViews[Name] | null {
    const views: NamedViews = this.views;

    return views[name].view;
  }

  /** A server message may have changed the state. */
  follow(state: SessionState): void {
    for (const [name, view] of Object.entries(this.views)) {
      messageProblems.guard(toProblemName(name), () => view.follow(state));
    }
  }

  /** The player's click changed the state: told at once. */
  changed(state: SessionState): void {
    for (const [name, view] of Object.entries(this.views)) {
      // A click never changes who is in the game.
      if (name === 'character') continue;

      messageProblems.guard(toProblemName(name), () =>
        view.followNow ? view.followNow(state) : view.follow(state),
      );
    }
  }

  cancelPending(): void {
    for (const view of Object.values(this.views)) view.cancelPending?.();
  }

  /** The window is told there is nothing any more, of everything but what is kept. */
  end(): void {
    for (const [name, view] of Object.entries(this.views)) {
      messageProblems.guard(toProblemName(name), () => view.end());
    }
  }
}
