import type { Logger } from '@main/logging/logger';
import { getPageName } from '@main/logging/pageNames';
import { isWindowSpotSave } from '@main/windowSpots/isWindowSpotSave';
import { SAVE_WINDOW_SPOT_CHANNEL, type WindowSpotSave } from '@shared/ipc/gamePageChannels';
import { type IpcMainEvent, ipcMain } from 'electron';

/**
 * The game pages' one message: a window they moved. Only from a game view, only a known window
 * with a valid spot; anything else is refused and logged. Returns the function that stops it.
 */
export function listenToGamePages(
  isGamePage: (pageId: number) => boolean,
  onWindowSpot: (save: WindowSpotSave) => void,
  logger: Logger,
): () => void {
  const listener = (event: IpcMainEvent, request: unknown): void => {
    const pageName = getPageName(event.sender);
    if (!isGamePage(event.sender.id)) {
      logger.warn(`${SAVE_WINDOW_SPOT_CHANNEL}: refused, not from a game view`, pageName);
      return;
    }
    if (!isWindowSpotSave(request)) {
      logger.warn(
        `${SAVE_WINDOW_SPOT_CHANNEL}: refused, invalid request from ${pageName}`,
        request,
      );
      return;
    }

    try {
      onWindowSpot(request);
    } catch (error) {
      logger.error(`${SAVE_WINDOW_SPOT_CHANNEL}: failed`, error);
    }
  };
  ipcMain.on(SAVE_WINDOW_SPOT_CHANNEL, listener);

  return () => ipcMain.removeListener(SAVE_WINDOW_SPOT_CHANNEL, listener);
}
