# Page tweaks (regular mode)

Changes we make inside a game view's page, carried over from Multiview one at a time
([module review](module-review.md)). They are a display aid only: they change what the page
draws, never what it sends.

## How they get into the page

- `src/page/main.ts` and the tweaks it starts (`src/features/*/page/`) are built into one
  self-contained script (an IIFE). Main imports it as a string (`virtual:page-script`, a plugin
  in `electron.vite.config.mts`), so a packaged app carries no extra file.
- `runPageTweaks` (`src/main/game/`) runs it in the game view on `dom-ready` of every page load
  of the site, with `webContents.executeJavaScript`. That is the page's own world, where the game's
  code can be reached through its chunks. Main sends the settings and the window spots in
  (`window.falconerPage.applySettings`, `applyWindowSpots`); the log reads the page's console
  (`[falconer] tweaks: …` lines under `game view slot-N`).
- The page's messages back: the game view's preload (`preload/game.ts`) puts only
  `falconerGame.saveWindowSpot` and `showPortrait` on the site's pages. A window it moved sends
  `game-page:save-window-spot`; main (`listenToGamePages`) takes it only from a game view and only
  for a known window with a valid spot. The portrait sends `game-page:portrait`; the game view
  takes it only from its own main frame and only as a PNG data URL of a sensible size
  (`isPortrait`). Anything else is refused and logged.
- `Registry` starts each tweak (a `BaseController`); one that throws is logged and left out.

## Settings

`settings.json` in the data folder (`AppSettings`, `src/shared/settings/`), read through the
`JsonFileStore` and held by `Settings` (`src/main/settings/`). The Settings window
(`overlay/SettingsDialog.svelte`) reads them with `overlay:settings` and sends all of them back
with `overlay:save-settings` on every change. Main applies them to every game view at once, then
saves. The window is laid out as in Multiview: a side menu of pages, headed sections, and cards
of rows (`SettingRow`) with the setting on the left and its control on the right, a switch
(`ToggleSetting`) or buttons side by side (`ChoiceSetting`). Until C6 builds it from feature
manifests, its pages are written by hand; General and About come with C6.

## Finding game code

Chunk names and minified names change with every deploy of the game, so nothing is looked up by
name. The page's loaded chunks (`/chunk-HASH.js`, from `performance`) are imported again, which
loads nothing new, and their exports are checked by shape.

## The world scene

The map is a Phaser scene. Its class has `showSayById`, `queueMergedFloat` and
`showFloatingText`; its chunk may load only when a character enters the game, so the search
repeats every 2 s (every 10 s after about 10 minutes, with a warning). The game keeps no
reference to the instance: every method of the class is wrapped until the first call on a
running scene (one with its Phaser `game.loop`), which hands over `this` and puts them all back.
Phaser binds `update` when the scene starts, so wrapping it alone wouldn't work. The site's front
page already loads the class and calls its methods on a scene that isn't set up, so a call
without `game` hands nothing over. The tweaks' listeners run inside the game's own call, so the
hook catches and logs anything they throw. (`GameSceneHook`, `hookGameScene`.)

## Lighting

Below ground and in caves the game covers the map with a dark layer and paints light onto it
(around the character, equipment, creatures, lit items, spell effects). The setting turns all of
it off with the game's own switch, not by skipping its methods:

- The scene reads `devVisualFeatures.lighting` on every frame. When it's false, it hides the
  dark layer and still drops the spell lights that ended. Skipping its lighting method instead
  would leave the last dark layer on screen and let spell lights pile up.
- `devVisualFeatures` is a frozen object the game only replaces in its developer mode. We give
  the scene a copy with `lighting: false`, and put the game's own object back when the setting is
  on again; both are kept per scene, so a new scene starts from what the game gave it.
- Off also saves work: the dark layer is redrawn on every frame a light changes.

## Frame rate

Each game view draws 60 times a second, even when small. Every frame costs CPU, GPU and memory.

- **The limit** is Phaser's own: `game.loop.setFPSLimit(n)`. "Game" puts back the limit the game
  had (remembered per loop), not 0, which would mean as often as the screen refreshes. Set again
  for a new scene, and only when it differs, because it restarts the loop.
- **The counter** counts the game's real frames by wrapping `loop.callback` (the game's step).
  Phaser's `actualFps` counts every screen refresh, also the ones its limit skips.
- **In the tiles the counter is drawn 3 times bigger** (`transform: scale(3)` from its corner).
  There the page is zoomed out to 0.5, which would leave it at half size. The page can't tell
  that zoom from its own screen scale, so main sends it (`falconerPage.applyZoom`, on every load
  and on every change), and anything zoomed out below 1 counts.

## Floating texts

Damage, healing and experience numbers, spell words and speech are drawn over the map. The game
creates them in `queueMergedFloat` → `showFloatingText` and `showSayById`, and fades them out with
tweens. These three methods are skipped (`GameSceneHook.skipMethods`):

- **When the setting is off.** Only the drawing: the chat and the game's own logs still get
  everything.
- **While the view draws no frames, and for a second after** (`FrameMonitor`, `isCatchingUp`). A
  hidden or covered view gets no animation frames, so the game stops too. The server's events
  keep coming, and when the view draws again the game creates a text for each of them at once:
  hundreds of them, and a jump of several hundred MB of memory. None of them would be seen
  anyway.

`showHitById` isn't skipped: it also plays the hit's effect.

## Spell effects

The game has its own option (Options → "Spell effects opacity"), but it only goes from 30 to 100 %
in steps of 10, kept per slot in the page's `localStorage`. Ours goes from 0 to 100 % by 1 and
applies to every game view.

- The scene draws each new spell effect and missile with its `spellEffectAlpha`. On every scene,
  that property becomes an accessor that reads our setting; what the game writes to it (its
  option, at start and on every change) is kept but unused. The game's own option therefore has
  no effect while the tweak runs.
- Effects already on the map keep their alpha: they last well under a second. The game's own
  option also sets those when it changes, briefly with its value.
- 0 % hides them. Nothing is sent to the server: it only changes what the page draws.

## Window positions

The game saves where some windows were left (chat, loot, character, friends…), in pixels from the
top left, on the server. About twenty have no saved spot (Party, Blessings, Quick sell, Hunt
report, Minimap, Report…) and open in the game's default place every time. `WindowPositions`
remembers those, and the inventory (`REMEMBERED_WINDOWS`, by class), as Multiview did:

- **The game's own saving is left alone**, except for the inventory: its pixels from the top left
  put a spot near the right edge of a ¼ view in the middle of a full one. Ours places it after the
  game does, so ours wins; the game's stays on the server.
- **Pixels from the nearer edge of the map**, per axis (`{edge: 'start' | 'end', offsetPx}`), so
  a window against the right edge or under the top bar stays there at any size: going from ¼ to
  full (the page's zoom changes too), resizing the app window. It's kept on the page.
- **Saved at the end of a drag on the header**, read after the game's last move; nothing is sent
  to the game.
- **Placed a few times after opening and after the view changes size** (0–600 ms): the game may
  still move a window next to its button, or back to its saved pixels once the map's canvas
  resizes. Picking the window up stops the rest.
- **Shared by every game view**: `window-spots.json` in the data folder, sent to every view when
  one saves. Not on the game's phone layout (≤ 480 px).
- **Settings → Game views → Remember window positions** turns it off; the spots stay.

The windows the game saves itself still go back to its pixels from the top left at another size.

## Minimize buttons

The game minimizes a few windows itself: Hunt Analyzer and Friends with a − button that turns
into ❐ (Expand); Twitch has a − that shrinks it to a mini player, shown only while the video
is on. `MinimizeWindows` puts the same button on the windows that
have none on a desktop (`MINIMIZABLE_WINDOWS`, by class: Chat, Session loot, Party, Minimap,
Twitch and the trackers), as Multiview's CollapsibleWindows did:

- **The game's look:** the same characters, titles and place, first in the header's
  `.window-actions`, so the game's own button styles apply.
- **A minimized window keeps only its header** (`falconer-minimized`, CSS only). A double click on
  the header, off its buttons, does the same. The header still drags it.
- **Kept per slot** in the page's `localStorage` (`falconer:minimized-windows`), so per character
  as in Multiview. Nothing is sent to the game.
- **Not on the game's phone layout** (≤ 480 px), which folds windows its own way.
- **Twitch too**, clipped rather than hidden, so its player keeps its size: it keeps playing (see
  "Twitch"). Minimized, the whole window is clipped away
  and a square button with its logo goes last in the game's city actions (`.hud-city-actions`),
  with the game's `hud-city-action` class for its look and height, 1:1; it expands the window.
  Without that row, the window folds to its header (`.twitch-body` at height 0) like the others.
- **Settings → Game views → Minimize buttons** removes the buttons and expands the windows; what
  was minimized comes back when it's turned on again.

## Resizable market

Settings → Game views → Resizable market (`marketWindow/page/MarketResizeController.ts`, setting
`gameViews.resizableMarket`, on by default): the market (`section.trade-window`: Store, NPC,
Valuables, Auction, RMT) gets a grip in its bottom right corner. Multiview only made it bigger
(1480 × 900); here it's dragged to any size.

- **The grip is the game's own** (`resize-handle grip-bottom-right`, as on Chat): same look and
  cursor. Not on the game's phone layout (≤ 640 px wide or ≤ 480 px high), which fills the screen.
- **The top left stays put:** the game centres the market with a transform until it's dragged, so
  a resize first places it where it is, as the game does when a drag starts.
- **Sizes in the page's pixels** (`currentCSSZoom` divides out the game's `--ui-zoom`), at least
  640 × 400, never past the screen's right or bottom edge; `max-height: 96vh` when ours.
- **Kept per game view** in the page's `localStorage` (`falconer:market-size`), saved at the end of
  a drag; double-clicking the grip forgets it and gives the game's size back. Off: the game's size.
- Nothing is sent to the game.

## Simple icons

Settings → Top bar → "Simple icons" swaps the pictures of the game's top-bar buttons for Lucide
line icons, as in Multiview:

- **CSS `content: url(…)` on the game's `<img class="nav-glyph-art">`**, scoped by a class on
  `<html>`: whatever the game renders follows, with no DOM write or observer.
- **By button id** (`#nav-character`…): stable, unlike the pictures' paths.
- Twitch and Discord get their logos from Simple Icons (CC0; Lucide has no brands), filled in
  the same gold. Twitch's picture is an inline `<svg>`, which `content` can't replace: for the
  brands the logo is the glyph box's background, with the game's picture hidden. Float keeps its
  own (already a line icon).
- The icons are in the code, not fetched. Their ISC licence is kept in a `/*! */` comment, so the
  page build minifies with legal comments kept (`electron.vite.config.mts`).

## Top bar

Settings → Top bar shows or hides, in every game view: the logo, Huntera Coins, Store, NPC Shop,
Auction, Discord, Twitch, Float, Invite, Ranking and Players online. Defaults as in Multiview
(the logo, the coins, Discord and Float hidden), except Twitch, shown.

- **Hiding:** one class per item on `<html>` (`falconer-hide-<id>`) and a `display: none` rule by
  selector (`topBarSelectors.ts`): whatever the game renders follows.
- **NPC Shop and Auction:** copies of the game's Store button, put after it (without its glow,
  the picture's hue turned). A click calls the game's own `selectTradeTab('npc' | 'auction')`,
  which sends one message only when that tab isn't loaded yet. Multiview clicked the Store first
  and switched the tab after, two messages for one click: not allowed here.
- **The game's state** (`src/page/game/GameStateHook.ts`): its class is found by its methods
  (`dispatch`, `configureQuickSellItem`, `selectTradeTab`), and its `dispatch`, run for every
  server message, gives the live instance. The two buttons stay hidden until it is found.

## Twitch

The game gives a viewer bonus (stamina ×1.5, the `twitch-stamina` status) while its own Twitch
player plays: its code sends `twitch-watching` while the player is playing. Twitch's embedded
player pauses itself out of sight: an IntersectionObserver (`trackVisibility`, 1 s delay) on its
page, with rules from Twitch's settings (`embed_ap_enforcement_*`: covered, less than half in
view, or under 300 × 150), checked in its own frame. Minimized, the game stops counting.

Minimized (see "Minimize buttons"), the Twitch window is clipped away but keeps its place and
size, and its player keeps playing, always: no setting. Who doesn't want it closes it with ×. The
square button in the city actions brings it back. (A setting, and a "background" mode toggled by
the top bar's Twitch button, came first; the minimize square replaced them.)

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
player (`TwitchPlayers`, one `TwitchPlayer` per slot), as each game page has its own: the game's
channel, muted, the same embed URL the game uses, in a native view over a spot in the bottom
right corner of that character's pane (`TwitchCorner`, measured by `twitchPlayers` as the game
pages' areas are), under a header with the character's name. It opens once the character is in
the game in minimal mode and closes when it switches back or leaves.

- The header's − minimizes it to a round Twitch icon in the pane's corner (purple with a red dot
  while live), which brings it back. Minimized, or with its pane off screen (another layout, an
  Insight page), it moves out of the window at the same size and keeps playing (a top-level page
  has no IntersectionObserver rule to break); a pause is resumed every 2 s, as the game resumes
  its own.
- Whether it plays is read from its video (playing, not ended, enough data), sent to main on
  every change (`preload/twitchPlayer.ts`). Its character then says `twitch-watching` as the game
  page would (`TwitchWatching`): `on: true` at once and every minute while it plays, `on: false`
  when it stops or the character switches back to regular. Nothing is said while the player
  doesn't really play.
- Tried in a hidden test window: the stream played at its size and kept playing moved out of the
  window.

## Loot colours

Settings → Loot (`lootColors/page/LootColorsController.ts`, rules in
`shared/settings/lootColors.ts`): each inventory slot (backpack, satchel, worn) takes the colour
of the first gold range its item's value is in, as Multiview's PriceHighlights did, but with the
ranges in settings.json for every game view instead of a window in each page.

- **Ranges:** a colour, a lower and an upper end, both counted; either may be empty (no limit).
  The first range that matches wins, so their order counts (moved with the arrows). A range with
  no lower end also takes the items without any value. Amounts read as `1500`, `1.5k`, `2kk`, `3m`.
- **The value follows the item's menu → Analyzer value** (the game's `analyzerValues`, `npc` when
  never set): Npc Value is the NPC price (`npcSellPrices`), or the auction price when the NPCs
  don't buy it; Auction Value is the auction price, or the NPC price when it has none; Own value is
  the player's number. A price of 0 counts as none (`pickItemValue.ts`).
- **The auction prices** aren't in the game's state: a chunk keeps them in a map filled from
  `item-values`, read through the getter exported next to it, both found by their code's shape
  as in Multiview (`page/game/AuctionPrices.ts`). Not found, Auction Value falls back to NPC.
- The slot's item is the game's own: `inventory()` by the slot's `data-pack`, `data-satchel` or
  `data-equip`. Painted on every page change and every 2 s (prices change without one), writing
  only what changed (a `data-falconer-loot` attribute and a `--falconer-loot-color` property).
- **Codes to share** (Export and Import under the ranges): the ranges, in order, as `F1` and
  base64url of 3 colour bytes and both ends as unsigned LEB128 per range (an end is stored as
  gold + 1, 0 for none), so 3 ranges make about 35 characters (`encodeLootColors`,
  `decodeLootColors`). Export copies it; Import opens a field whose Confirm replaces the ranges
  (Escape or Cancel closes it). A code that doesn't read, or with more than 12 ranges, is
  refused. The switch isn't in the code. Kept small: the Loot page will hold more sections.
- Read only: nothing is sent to the game.

## Hunt loot list

Settings → Loot → Simpler loot list (`huntLoot/page/HuntLootListController.ts`, setting
`gameViews.huntLootList`, on by default), as Multiview's HuntLootList: a hunt's possible loot
(`.hunt-loot`) made quicker to go through.

- **Rows:** clicking anywhere on a row toggles Take; the checkbox and the Take / Dispatch header
  are hidden. Taken rows have a blue edge on the left, the others are dimmed. Rows the game
  always takes (`.always`) stay as they are.
- **Name and rarity** stack next to the icon.
- **Dispatch:** the dropdown (`select.hunt-loot-dispatch`) hides behind a button per route it
  offers (Sell, Depot, Guild, named as its options). The chosen one again sets it back to Don't
  dispatch. A route the select disables (Guild for items that aren't creature products) is
  disabled, with the option's title.
- **The game's controls stay the source of truth,** hidden: a row clicks the checkbox, a button
  sets the select's value and fires `change`, exactly what the game's own controls do. The game
  also sets them in place (presets, imports) without a DOM change, so the buttons follow on every
  page change and every 0.5 s, writing only what changed.
- All the styles sit under a `falconer-hunt-loot` class on the list: off removes it and the
  buttons, and the game's list is back.

## Portrait

The top bar's tile shows the character as the game draws it in its header (`#header-portrait
canvas`, 88×88, transparent), in place of the vocation's letters (`portrait/page/`).

- **Read with `toDataURL`**, a PNG of about 2 kB. The game draws it once and again only when the
  outfit or its colours change, which is done in character details (`section.outfit-window`).
- **When it's read:** canvas pixels don't show in the DOM, so a MutationObserver can't see a new
  drawing. The canvas is in the page before the game draws in it, so once it's there it's read
  every 0.5 s until it holds a drawing (at most 5 min): that's the portrait once the game is
  loaded. After that, read when character details closes (its `hidden` comes back) and on any
  click inside it, each time at 0.3, 1.5 and 4 s, as the game may draw a moment later. Only a
  portrait that changed, and not a blank canvas, is sent.
- Another name in the header (back through the character list on the same canvas) reads it again
  at 0.3, 1.5 and 4 s.
- The window keeps it per slot, through leaving and coming back; another character entering drops
  it until their own comes, with the letters meanwhile.
- Read only: nothing is sent to the game.
