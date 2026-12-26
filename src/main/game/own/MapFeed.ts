import { WorldMap } from '@core/map/WorldMap';
import { messageProblems } from '@core/messages/MessageProblems';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SiteAccess } from '@main/game/createSiteAccess';
import type { MapCreature, MapTerrain, SlotMap } from '@shared/views/SlotMap';
import type { FloorChanges } from './FloorChanges';

/** Steps take 100–350 ms: the Map screen gets the creatures at most this often. */
const CREATURES_INTERVAL_MS = 40;
/** The game's appearances are read this long after the character is in: not while it loads. */
const FLOOR_CHANGES_DELAY_MS = 3_000;

export interface MapFeedEvents {
  /** Another instance's terrain, or none once ended. */
  onTerrain(terrain: MapTerrain | null): void;
  onCreatures(creatures: MapCreature[]): void;
}

/** One connection's map: where everything is, told to the Map screen as it changes. */
export class MapFeed {
  /** Null once ended. */
  private map: WorldMap | null = new WorldMap();
  private creaturesTimer: NodeJS.Timeout | undefined;

  constructor(
    private readonly events: MapFeedEvents,
    private readonly floorChanges: FloorChanges,
  ) {}

  get current(): SlotMap {
    return { terrain: this.map?.terrain ?? null, creatures: this.map?.creatureList ?? [] };
  }

  receive(message: GameMessage): void {
    const change = this.map?.receive(message);
    if (change === 'terrain') {
      clearTimeout(this.creaturesTimer);
      this.events.onTerrain(this.current.terrain);
      this.tellCreatures();
    } else if (change === 'creatures' && !this.creaturesTimer) {
      this.creaturesTimer = setTimeout(
        () => messageProblems.guard('map creatures', () => this.tellCreatures()),
        CREATURES_INTERVAL_MS,
      );
    }
  }

  /**
   * The Map screen's stairs and ladders, read once the character is in and things are quiet (a
   * few seconds after), so they never hold up a connect. The first read of a run is the slow one
   * (about 5 s); later connects find it done.
   */
  loadStairs(site: SiteAccess, name: string): void {
    const delayMs = this.floorChanges.isAsked ? 0 : FLOOR_CHANGES_DELAY_MS;
    setTimeout(async () => {
      if (!this.map) return;

      const ids = await this.floorChanges.read(site, name);
      if (this.map?.setFloorChangeIds(ids) === 'terrain') {
        this.events.onTerrain(this.map.terrain);
      }
    }, delayMs);
  }

  /** The window is told there is no terrain any more. */
  end(): void {
    clearTimeout(this.creaturesTimer);
    this.map = null;
    this.events.onTerrain(null);
  }

  private tellCreatures(): void {
    this.creaturesTimer = undefined;
    if (this.map) this.events.onCreatures(this.map.creatureList);
  }
}
