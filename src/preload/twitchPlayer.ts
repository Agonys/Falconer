import { TWITCH_PLAYING_CHANNEL, TWITCH_RESUME_CHANNEL } from '@shared/ipc/twitchPlayerChannels';
import { ipcRenderer } from 'electron';

/**
 * Minimal mode's Twitch players (`TwitchPlayers`): runs in each player's frame (Twitch's own
 * embed) in the hidden players page. This tells main every second whether the stream plays,
 * read from its video, and plays it again when asked. Nothing is exposed to Twitch's scripts.
 * The page holding the frames is left alone.
 */

// The preloads are type-checked without the DOM's types.
interface Video {
  paused: boolean;
  ended: boolean;
  readyState: number;
  play(): Promise<void>;
}
interface Page {
  location: { origin: string };
  document: {
    querySelector(selector: string): unknown;
  };
}

/**
 * `TWITCH_PLAYER_ORIGIN`, written out: the game views' preload imports that module too, and a
 * module two preloads share would become a chunk a sandboxed preload can't load.
 */
const PLAYER_ORIGIN = 'https://player.twitch.tv';
const CHECK_EVERY_MS = 1_000;
/** Enough data to play on (`HAVE_FUTURE_DATA`). */
const HAVE_FUTURE_DATA = 3;

const { document, location } = globalThis as unknown as Page;
const findVideo = (): Video | null => document.querySelector('video') as Video | null;

if (location.origin === PLAYER_ORIGIN) {
  // Every second, not only on a change: a report that stops coming means the frame is gone.
  setInterval(() => {
    const video = findVideo();
    const isPlaying =
      video !== null && !video.paused && !video.ended && video.readyState >= HAVE_FUTURE_DATA;
    ipcRenderer.send(TWITCH_PLAYING_CHANNEL, isPlaying);
  }, CHECK_EVERY_MS);

  ipcRenderer.on(TWITCH_RESUME_CHANNEL, () => {
    findVideo()
      ?.play()
      .catch(() => undefined);
  });
}
