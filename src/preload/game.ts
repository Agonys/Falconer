import { type FalconerGameApi, SAVE_WINDOW_SPOT_CHANNEL } from '@shared/ipc/gamePageChannels';
import { contextBridge, ipcRenderer } from 'electron';

const SITE_ORIGIN = 'https://huntera.com.br';

/** Send only: the page can tell main where a window was left, and nothing else. */
const falconerGameApi: FalconerGameApi = {
  saveWindowSpot: (save) => ipcRenderer.send(SAVE_WINDOW_SPOT_CHANNEL, save),
};

// The preloads are type-checked without the DOM's types.
const { origin } = (globalThis as unknown as { location: { origin: string } }).location;
if (origin === SITE_ORIGIN) contextBridge.exposeInMainWorld('falconerGame', falconerGameApi);
