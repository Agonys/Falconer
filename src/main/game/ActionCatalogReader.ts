import { readActionCatalog } from '@core/actionBar/readActionCatalog';
import type { FetchText } from '@core/protocol/extractProtocol';
import { Logger } from '@main/logging/Logger';
import type { ActionCatalog } from '@shared/views/ActionBar';

/** The game's action lists, read from its scripts when the skill window is first opened. */
class ActionCatalogReader {
  private reading: Promise<ActionCatalog | null> | null = null;

  /** Kept for the run once read; a failed read is tried again at the next opening. */
  read(fetchText: FetchText): Promise<ActionCatalog | null> {
    this.reading ??= readActionCatalog(fetchText).catch((error: unknown) => {
      Logger.warn('action lists not read', error);
      this.reading = null;

      return null;
    });

    return this.reading;
  }
}

export const actionCatalogReader = new ActionCatalogReader();
