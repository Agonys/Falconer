import { messageProblems } from '@core/messages/MessageProblems';
import type { SessionState } from '@core/session/SessionState';
import { ActionBarService } from '@main/game/actionBar/ActionBarService';
import { BattleService } from '@main/game/battle/BattleService';
import type { CharacterReporter } from '@main/game/CharacterReporter';
import { DailyRewardService } from '@main/game/dailyReward/DailyRewardService';
import { LootFeed, type LootFeedEvents } from '@main/game/dispatch/LootFeed';
import { expeditionFamiliesCatalog } from '@main/game/ExpeditionFamiliesCatalog';
import { GuildFeed } from '@main/game/guild/GuildFeed';
import { HuntService } from '@main/game/hunt/HuntService';
import { ImbuingService } from '@main/game/imbuing/ImbuingService';
import { MarketService } from '@main/game/market/MarketService';
import { PreyService } from '@main/game/prey/PreyService';
import { SocialService } from '@main/game/social/SocialService';
import { toCharacterSheet } from '@main/game/toCharacterSheet';
import type { OwnViewName, OwnViews } from '@shared/views/OwnViews';
import type { MapCreature, MapTerrain } from '@shared/views/SlotMap';
import type { MapFeed } from './MapFeed';
import { type ConnectionView, SlotView } from './SlotView';

/**
 * The Character screen's sheet is built and compared at most this often: doing it for every
 * message of a fight blocks the main process. See docs/minimal-mode/connection.md.
 */
const SHEET_CHECK_INTERVAL_MS = 100;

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
      hunting: new SlotView(BattleService.buildView, tell('hunting')),
      social: new SlotView(SocialService.buildView, tell('social')),
      market: new SlotView(MarketService.buildView, tell('market')),
      marketCatalog: new SlotView(MarketService.buildCatalogView, tell('marketCatalog')),
      traders: new SlotView(MarketService.buildTradersView, tell('traders')),
      guild: this.guild,
      imbuing: new SlotView(ImbuingService.buildView, tell('imbuing')),
      loot: new LootFeed(events.lootEvents(slotId)),
      sheet: new SlotView(
        (state, sent) => toCharacterSheet(state, sent, expeditionFamiliesCatalog.get()),
        tell('sheet'),
        { throttle: { intervalMs: SHEET_CHECK_INTERVAL_MS, problemName: 'view sheet' } },
      ),
      huntEntry: new SlotView(HuntService.buildEntryView, tell('huntEntry')),
      huntFavorites: new SlotView(HuntService.buildFavoritesView, tell('huntFavorites')),
      huntRoute: new SlotView(HuntService.buildRouteView, tell('huntRoute')),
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
