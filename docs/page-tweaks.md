# Page tweaks (regular mode)

Changes we make inside a game view's page, carried over from Multiview one at a time
(Taskora, label `module-review`). They are a display aid: they change what the page
draws, and send nothing but one message for one click of the player ([AGENTS.md](../AGENTS.md),
"Rules").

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
(`ToggleSetting`) or buttons side by side (`ChoiceSetting`). Its pages are written by hand
(`overlay/settings/`).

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

**Preloads are single files:** a sandboxed preload can't `require` anything but `electron`.
A module two preloads import becomes a shared chunk, so the build fails on one
(`selfContainedPreloads` in `electron.vite.config.mts`); the Twitch preload writes the
player's origin out instead of importing it.

## The tweaks

Each tweak's document is the `README.md` of its feature folder, with the reasons behind it:

- [Lighting](../src/features/lighting/README.md): lighting off with the game's own switch.
- [Frame rate](../src/features/frameRate/README.md): FPS limit and counter.
- [Floating texts](../src/features/floatingTexts/README.md): damage/heal/speech texts off, and skipped while a view draws nothing.
- [Spell effects](../src/features/spellEffects/README.md): spell effect opacity 0–100 %.
- [Window positions](../src/features/windowPositions/README.md): remembered spots for windows the game doesn't save.
- [Minimize buttons](../src/features/minimizeWindows/README.md): − / ❐ on more game windows.
- [Resizable market](../src/features/marketWindow/README.md): a grip to resize the market.
- [Friend invite button](../src/features/friendInvite/README.md): invite an online friend from their row.
- [Simple icons](../src/features/navIcons/README.md): line icons in the top bar.
- [Top bar](../src/features/topBar/README.md): show or hide top bar items; NPC Shop and Auction buttons.
- [Twitch](../src/features/twitchPlayer/README.md): keeping the stamina bonus: the game's player minimized, and minimal mode's own players.
- [Loot colours](../src/features/lootColors/README.md): inventory slots coloured by item value; shareable codes.
- [Hunt loot list](../src/features/huntLoot/README.md): simpler hunt loot list.
- [Hunt report columns](../src/features/huntReportColumns/README.md): the "Last hunt" report in three columns.
- [Portrait](../src/features/portrait/README.md): the character's portrait for the top bar tile.
