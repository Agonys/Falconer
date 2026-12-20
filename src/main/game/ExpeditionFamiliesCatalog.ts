import { readExpeditionFamilies } from '@core/guild/readExpeditionFamilies';
import type { FetchText } from '@core/protocol/extractProtocol';
import { Logger } from '@main/logging/Logger';

/** The expedition families' monsters, read from the site's scripts once a run. */
class ExpeditionFamiliesCatalog {
  private families: Record<string, string[]> = {};
  private isAsked = false;

  /** Empty until read. */
  get(): Record<string, string[]> {
    return this.families;
  }

  /** A failed read is not tried again this run: the walk fetches every script of the site. */
  load(fetchText: FetchText): void {
    if (this.isAsked) return;

    this.isAsked = true;
    readExpeditionFamilies(fetchText)
      .then((families) => {
        this.families = families;
      })
      .catch((error: unknown) => Logger.warn('expedition families not read', error));
  }
}

export const expeditionFamiliesCatalog = new ExpeditionFamiliesCatalog();
