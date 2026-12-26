import { readFloorChanges } from '@core/map/readFloorChanges';
import type { SiteAccess } from '@main/game/createSiteAccess';
import { Logger } from '@main/logging/Logger';

/** The game's floor-change appearances, read once a run (4 MB); asked again after a failure. */
export class FloorChanges {
  private reading: Promise<ReadonlySet<number>> | null = null;

  get isAsked(): boolean {
    return this.reading !== null;
  }

  /** Stairs and ladders for the Map screen; none (and a warning) when they can't be read. */
  async read(site: SiteAccess, name: string): Promise<ReadonlySet<number>> {
    if (!this.reading) {
      const startedAt = Date.now();
      this.reading = readFloorChanges(site.fetchText, site.fetchBytes).then((ids) => {
        Logger.info(
          `${name}: ${ids.size} floor-change appearances read in ${Date.now() - startedAt} ms`,
        );
        return ids;
      });
    }
    try {
      return await this.reading;
    } catch (error) {
      this.reading = null;
      Logger.warn(`${name}: the game's appearances could not be read, no stairs on the map`, error);
      return new Set();
    }
  }
}
