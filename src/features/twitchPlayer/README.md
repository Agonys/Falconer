# Twitch

## What the player gets

The game gives a viewer bonus (stamina ×1.5, the `twitch-stamina` status) while its own Twitch
player plays: its code sends `twitch-watching` while the player is playing. Twitch's embedded
player pauses itself out of sight: an IntersectionObserver (`trackVisibility`, 1 s delay) on its
page, with rules from Twitch's settings (`embed_ap_enforcement_*`: covered, less than half in
view, or under 300 × 150), checked in its own frame. Minimized, the game stops counting.

Minimized (see [minimize-buttons.md](../minimizeWindows/README.md)), the Twitch window is clipped away but
keeps its place and size, and its player keeps playing, always: no setting. Who doesn't want it
closes it with ×. The square button in the city actions brings it back.

- **In the player's frame** (`preload/keepTwitchPlaying.ts`): the game views' preload also runs
  in their frames (`nodeIntegrationInSubFrames`; no Node either way). In `player.twitch.tv` it
  puts, before Twitch's scripts, an IntersectionObserver that always reports the player fully in
  view at its last real size (a clipped frame is reported as 0 × 0, which breaks the size rule).
  Shown, that's what the browser sees anyway. Only the game embeds a Twitch player in a game view.
- **Resuming while minimized** (`twitchPlayer/page/TwitchKeepPlayingController.ts`): the game
  retries `play()` after any pause (a stall, an ad) only while its player isn't covered
  (`elementFromPoint` at its centre), which a minimized one always is. So while minimized, a
  player that reports `Idle` (Twitch's `UPDATE_STATE`) gets the embed's own play command
  (`{namespace: 'twitch-embed-player-proxy', eventName: 3}`) every 2 s; the game reports
  watching itself once it plays.
- **Nothing is sent to the game from Falconer:** the game's own player plays the stream, and the
  game's own code reports it, as when the window is open.
- **Cost:** minimized, Chrome doesn't paint the frame, but the stream still downloads and decodes
  at the player's size (about 480 × 270). Forcing 160p would save more, but Twitch reads its
  quality only when the player loads, so it would stay low when shown.
- Tried with a live channel: hidden by `overflow` or `clip-path`, the player paused within
  seconds without the observer and kept playing with it.

### Minimal mode

The game page is taken over in minimal mode, and the stamina bonus counts only while the client
sends `twitch-watching { on: true }`: the game's own window sends it as its player starts playing
and again every minute (`setTwitchWatching`; once a minute in the recordings), and `on: false`
once it pauses, ends or goes offline. So in minimal mode each character in the game has its own
player, as each game page has its own: the game's channel, muted, the same embed URL the game
uses. It opens once the character is in the game in minimal mode and closes when it switches
back or leaves.

All the players are frames of one hidden page (`TwitchPlayers`), so they share one Twitch page
process: four players took about 290 MB there, against 4 × 120 MB as four windows (measured
2026-12-15, at 160p).

- **The page** is rendered off screen (`offscreen`: Chromium draws it into memory, 1 frame a
  second, and nobody sees it), so it counts as visible. It is made by main
  (`twitchPlayersPage.ts`) and loaded as if from the game's site (`baseURLForDataURL`: nothing is
  fetched from there), because Twitch's embed plays only inside a page of its `parent`. It opens
  with the first player and closes, with its processes, after the last.
- **The players** sit two by two, 640×360 each, all in view: Twitch's embed doesn't autoplay
  below 400×300 CSS pixels ("Autoplay disabled … requirements … not met: size"), and pauses a
  frame out of view (a fourth one stacked below the others did). Each frame is named after its
  slot; main adds and removes them (`addPlayer`, `removePlayer`).
- **Whether one plays** is read from its video (playing, not ended, enough data) by the preload,
  which runs in each player frame (`nodeIntegrationInSubFrames`; `preload/twitchPlayer.ts`) and
  reports every second. Reports are taken only from Twitch's frames of that page, by frame
  name. A frame silent for 5 s no longer counts as playing; silent for 20 s (its process
  crashed, or it failed to load) it is loaded again, at most 3 times in 10 minutes. A pause (a
  stall, an ad) is resumed every 2 s, as the game resumes its own.
- **Lowest quality** (`lowestTwitchQuality.ts`, run in the frame's own world: React's fields
  aren't seen from the preload's): Twitch's player is the `mediaPlayerInstance` prop of one of
  its React components, and `setQuality` gets the last of `getQualities()` (720p30 … 160p30).
  It is tried on each report until the player knows its qualities, so it's set before the
  stream starts (set just after, the stream stalled for a second), and again after the stream
  stops. Tried 2026-12-15: 1280×720 became 284×160 and kept playing; 2.4 Mbit/s down to 0.23.
- Only the page's own console is logged (`logPageMessages`): the players' frames, Twitch's
  warnings included ("MaxListenersExceededWarning", "Playhead stalling"), aren't.
- The pane's round Twitch button (bottom right; purple with a red dot while live, struck through
  when off) and the Character screen's switch turn it off or on. Off, its frame is removed (the page
  and its processes too if it was the last), `twitch-watching { on: false }` goes out, and the
  stamina bonus stops (the player's choice). It stays off for that slot, across reconnects, for
  this run (`OwnConnections.setTwitchClosed`, `isTwitchClosed` in the connection's status).
- Its character says `twitch-watching` as the game page would (`TwitchWatching`): `on: true` at
  once and every minute while it plays, `on: false` when it stops or the character switches
  back to regular. Nothing is said while the player doesn't really play.
- Tried before: a native view per player in the pane's corner (zoomed out to fit Twitch's size
  rule; started out of the window, it never played), then a hidden window per player. In a
  window of its own, the player page ignores the embed's commands (`twitch-embed-player-proxy`,
  `SetQuality` = 8, even `Pause`): they only work in a frame.

## Where the code is

`src/features/twitchPlayer/page/` (the game page's side):

- `page/TwitchKeepPlayingController.ts`: minimizeWindows' class: the window is clipped away, with its square in the city actions.

Outside this folder (files that belong to it or name it; its setting, if any, is in `AppSettings` and `sanitizeAppSettings`):

- `src/main/ipc/createInvokeHandlers.ts`
- `src/main/views/TwitchPlayers.ts`
- `src/main/views/createPageLayers.ts`
- `src/main/views/twitchPlayersPage.ts`
- `src/preload/twitchPlayer.ts`
- `src/renderer/src/App.svelte`
- `src/renderer/src/screens/character/CharacterScreen.svelte`
- `src/renderer/src/shell/panes/TwitchButton.svelte`
- `src/renderer/src/stores/twitchPlayers.svelte.ts`
- `src/shared/ipc/eventChannels.ts`
- `src/shared/ipc/invokeChannels.ts`
- `src/shared/ipc/isEventChannel.ts`
- `src/shared/ipc/isInvokeChannel.ts`
- `src/shared/ipc/twitchPlayerChannels.ts`

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

No `index.ts` yet (the contract in [features.md](../../../docs/features.md) asks for one per part).
Today `TwitchKeepPlayingController` is imported by `src/page/main.ts` (starts it, with its dependencies).

## Depends on

Kernel parts it imports:

- `@page/BaseController`
- `@page/Logger`
- `@shared/twitch/twitchOrigins`
