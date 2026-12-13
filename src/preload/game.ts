import {
  type FalconerGameApi,
  PORTRAIT_CHANNEL,
  SAVE_WINDOW_SPOT_CHANNEL,
} from '@shared/ipc/gamePageChannels';
import { GAME_SITE_ORIGIN, TWITCH_PLAYER_ORIGIN } from '@shared/twitch/twitchOrigins';
import { contextBridge, ipcRenderer } from 'electron';
import { keepTwitchPlaying } from './keepTwitchPlaying';

/** Send only: the page can tell main where a window was left and how the character looks. */
const falconerGameApi: FalconerGameApi = {
  saveWindowSpot: (save) => ipcRenderer.send(SAVE_WINDOW_SPOT_CHANNEL, save),
  showPortrait: (portrait) => ipcRenderer.send(PORTRAIT_CHANNEL, portrait),
};

// The preloads are type-checked without the DOM's types. This runs in every frame of a game
// view: the site itself, and the frames in it (`nodeIntegrationInSubFrames`).
const { origin } = (globalThis as unknown as { location: { origin: string } }).location;
if (origin === GAME_SITE_ORIGIN) contextBridge.exposeInMainWorld('falconerGame', falconerGameApi);
// Only the game embeds a Twitch player in a game view.
if (origin === TWITCH_PLAYER_ORIGIN) contextBridge.executeInMainWorld({ func: keepTwitchPlaying });
