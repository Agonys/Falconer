import { TWITCH_PLAYING_CHANNEL, TWITCH_RESUME_CHANNEL } from '@shared/ipc/twitchPlayerChannels';
import { ipcRenderer } from 'electron';

/**
 * Minimal mode's Twitch player page (`TwitchPlayers`): Twitch's own player, loaded as a page of
 * its own. This tells main whether the stream plays, read from its video, and plays it again
 * when asked. Nothing is exposed to Twitch's scripts.
 */

// The preloads are type-checked without the DOM's types.
interface Video {
  paused: boolean;
  ended: boolean;
  readyState: number;
  play(): Promise<void>;
}
interface Page {
  document: {
    querySelector(selector: string): unknown;
  };
}

const CHECK_EVERY_MS = 1_000;
/** Enough data to play on (`HAVE_FUTURE_DATA`). */
const HAVE_FUTURE_DATA = 3;

const { document } = globalThis as unknown as Page;
const findVideo = (): Video | null => document.querySelector('video') as Video | null;

let wasPlaying: boolean | null = null;
setInterval(() => {
  const video = findVideo();
  const isPlaying =
    video !== null && !video.paused && !video.ended && video.readyState >= HAVE_FUTURE_DATA;
  if (isPlaying === wasPlaying) return;

  wasPlaying = isPlaying;
  ipcRenderer.send(TWITCH_PLAYING_CHANNEL, isPlaying);
}, CHECK_EVERY_MS);

ipcRenderer.on(TWITCH_RESUME_CHANNEL, () => {
  findVideo()
    ?.play()
    .catch(() => undefined);
});
