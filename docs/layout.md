# Layout

The behaviour below is what the prototype (`src/renderer/src/`) shows.

## The model

There are always four **slots**, one tile each, and each is one account (see
`sessions-and-modes.md`, "Four accounts, one per slot"). A slot with no character in game shows
the site's page from the start: its login form, or its character list if the account is still
logged in. The site's page is light, and even minimal mode signs in through it. It's the same
native view as a game page: Play there goes on into the game, and the
character who enters takes the slot. Using another account in a slot means logging out on the
site's page. The window shows 1, 2 or 4 **panes**; each shows one slot. A character's pane
is in its own mode: a regular pane shows the game page, a minimal pane shows our screen. One
pane at a time has the **focus**: a coloured frame, and the same colour on its tile.

```
┌───────┬──────────────────────────────────────────────────────────────┐
│ brand │ [Aldric  Minimal] [Brynja Minimal●] [Corvin …] [Sign in ┄]  ▭▯▦│  tiles
├───────┼──────────────────────────────┬───────────────────────────────┤
│ rail  │ pane (Aldric)                │ pane (Brynja)                 │
│       │  game page                   │  our Hunt screen              │
│       │                              │                               │
│ Party │                              │                               │
└───────┴──────────────────────────────┴───────────────────────────────┘
```

- **The tiles line up with the panes.** The brand sits above the rail; the tiles start where the
  panes start.
- **The tiles never move on their own.** Picking a character changes what a pane shows, not the
  tile order, so a tile and its F key stay put. Only dragging a tile (or Alt-dragging a
  pane) reorders them.
- **The panes follow the tile order.** In 4 panes, tile 1 is top left, tile 2 top right, tile 3
  bottom left, tile 4 bottom right. In 2 panes, the slot whose tile comes first is on the left.
- All tiles look alike whether on screen or not: no divider, no dimming. The focus frame shows
  the one you're on; there are no pane numbers or names.
- Layouts: **1**, **2 side by side**, **4** (the picker at the end of the tile row). Uneven
  layouts (one large pane with 2 or 3 small ones) may come later.
- The layout, the rail and the tile order are remembered. After a restart the panes show the
  first slots in the remembered tile order and tile 1 has the focus: no pane assignment is
  saved, per layout or otherwise. Each slot keeps its own storage partition whatever its tile.
- Every start is a fresh one: no "where you left off". Each character opens on its mode's first
  view (**Game** when regular, **Hunt** when minimal), whatever it showed before; the party list
  is open. Decided 2026-12-11: players find their way back themselves.
- The update badge (`docs/updates.md`) sits before the layout picker while an update downloads
  or waits for a restart.

## Focus

- Click a pane, click its tile, or press F1–F4 (the Nth tile, in every layout: the same as
  clicking it; not while Settings is open). A game page may have the keyboard, so in the real
  app F1–F4 is also watched
  on every view's `before-input-event`, like Alt.
- **Ctrl+Tab** and **Ctrl+Shift+Tab** click the next or previous tile with a logged-in character,
  from the focused one, wrapping around. Other tiles are skipped; with fewer than two such
  characters nothing happens.
- Clicking the tile of a slot **on screen** only moves the focus.
- Clicking the tile of a slot **off screen** replaces the focused slot on screen, instantly, and
  focuses it. The tiles don't move; in 2 panes the two sides may trade places to keep tile order.
- A larger layout keeps what the panes showed and fills the new panes with the slots not on
  screen, in tile order. A smaller one keeps the focused slot on screen.

## Full size

- **Ctrl+1–4** shows the Nth tile's slot alone, in one pane, and focuses it. Another Ctrl+N
  meanwhile only changes the slot shown.
- **Ctrl+`** or **Ctrl+0** goes back to the layout and panes from before (the physical key counts,
  since with Ctrl a keyboard layout or a dead key may not type `` ` ``). With the 1-pane layout
  chosen, that is one pane again, showing the slot it showed before full size. The slot that was full size keeps
  the focus if it's among them; otherwise the first pane takes it.
- Full size is only for now: `workspace.json` keeps the layout it came from, so a restart opens
  that. Picking that layout in the picker is the same as Ctrl+`; picking another leaves full size
  behind. A tile drag or an Alt swap meanwhile shows in the layout it goes back to.
- **Ctrl+R** loads the selected tile's game page again (the physical key counts). Nothing while
  an Insight page is open, since no tile is selected then.
- **Ctrl+F** goes to the search field of what is in front and selects its text
  ([Search](#search)). The window alone reads it: a game page keeps its own Ctrl+F.
- Like F1–F4, Ctrl+Tab, Ctrl+R and the full-size keys work wherever the keyboard is (game views and the
  overlay pass them on), but
  not while Settings is open. One shared function reads them (`readShellShortcut`). The game
  itself uses none of the defaults. Ctrl+5 (Multiview's Live page) has no counterpart yet. All of
  them can be rebound ([Keys](#keys)).

## Keys

Settings → Keyboard lists every shortcut and rebinds them (`settings.json`, `keyboard`; the list
is `shared/keyboard/shortcuts.ts`, the defaults `shared/settings/keyboardBindings.ts`). The keys
named elsewhere in these docs are the defaults. A binding is a physical key with its modifiers, so
a keyboard layout can't change it; Ctrl with a key that types `` ` `` also goes back to the layout.

- **Read everywhere** (the window, game views, the overlay): the tile, character, full-size and
  back-to-layout keys and reload. A key bound to one of them no longer reaches the game page. Not under Settings:
  there the overlay keeps every key, so a new one can be recorded.
- **Read by the window alone:** search, the map's follow key. A game page
  keeps its own Ctrl+F.
- **What can be bound** (`checkKeyChord`): an F key (not F12), or any key with Ctrl or Alt, so
  nothing swallows typing. Not Ctrl+Alt (AltGr types with it), not the text fields' editing keys
  (Ctrl+A/C/V/X/Y/Z, Ctrl with arrows, Home, End, Delete, Backspace), not Esc, Enter, Tab without Ctrl or the
  Super key. Only the map's key may be a plain one: it is never read in a text field.
- **Two shortcuts never share keys:** the page says which one has them and saves nothing. Restore
  defaults puts every key back.
- **Fixed**, shown on the same page: Alt held (arrange), Ctrl held on an item (no amount prompt),
  Shift+click on a skill slot, Up/Down in an amount field, Esc, Enter, the mouse's side
  buttons. Alt and Ctrl are held modifiers, read from page events and mouse drags: rebinding them
  would touch the arranging covers and the item drags, so they stay.

### Search

One handler for every screen (`navigation/focusSearchField`): a field is marked
`data-search-field`; the focused pane, or an open Insight page, `data-search-scope`.

- **Which fields:** hunts (list and analysis), Bestiary monsters, guild members, Social's friends
  and ignored, the Market's items and traders, the depot, the Character screen's "Add monster",
  the skill window's lists and ignored monsters, Insight's drops and loot presets.
- **An open dialog wins:** its field, or nothing if it has none; the screen behind is never
  reached.
- **Several fields:** the one already typed in keeps the keyboard; else the first (Friends, the
  skill list, loot presets' item search). A hidden one (a narrow pane) doesn't count.
- Nothing without a field, under Settings, or in a regular pane.
- **The key at the field's end:** only on the field Ctrl+F would go to now, so it moves with the
  focused pane, an open dialog and the field typed in. A new search field is a
  `navigation/SearchField`, which has the mark and the key.

## Switching without flicker

A minimal character's screen stays mounted, hidden, while its slot is off screen
(`workspace.mountedSlots`): switching to it (a tile, F1–F4, Ctrl+1–4) shows it as it was, scroll
position and a dragged map included, with nothing read or loaded again.

A game view must never be seen while it changes size: its page lays itself out again, the zoom
arrives after the size, and the map is black until it has drawn. `GameViews` in main does:

- **In one pane, the other views wait behind the shown one**, at its size and full zoom. Picking
  another slot (a tile, F1–F4, Ctrl+1–4) only brings its view to the front: nothing resizes.
  They keep drawing, so the GPU draws every game at full size.
- **First load: each tile has a cover with a spinner** until its page has finished loading and
  drawn 3 frames at its size. Each tile shows as soon as its own page is ready.
- **To the tiles (a layout change):** a view that appears, changes zoom or jumps in size (by more
  than a quarter, not dragging the window's edge) changes it behind a cover with a spinner over
  its own tile; the tile borders and the gaps between tiles stay the window's. Once the covers
  are drawn the views move; all covers go together once each page has drawn 3 frames at its new
  size (1.5 s at most). Until the views have moved, one box under the tile covers also hides
  the gaps, where the old full-size view still is; it goes once the covers page has drawn a
  frame after the move (a view can't draw outside its bounds), about 2 frames.
- **From the tiles to one pane:** the chosen view moves to the bottom of the stack and grows to
  full size there, hidden by the other tiles. A cover hides its own tile (with a spinner) and the
  gaps, with holes where the other tiles still show. Once it has drawn at full size, a cover
  with a spinner goes over the whole pane and it goes on top under it, the others behind it.
  At the bottom of the stack its frames may not reach the screen, so the cover stays until it
  has drawn 3 frames on top, the game's map included: no stale tile-sized picture, no black
  map.
- A newer placement replaces one still waiting, so a fast switch never ends in a mixed layout.
- **The covers are a transparent page with solid boxes** in the app's background, cut where a
  game view must still show, and spinners (`createPaneCovers`), above the game views and below the overlay. A page under one is still on
  screen for Chromium, so it gets its new size; a hidden page, or one outside the window, only
  gets it once shown, which is the flicker this avoids. A plain native view draws nothing over a
  game view on Linux.

Measured under Xvfb (software drawing): 200–300 ms covered going to or from full size, none
between full-size slots.

## Tiles (top row)

- Outfit, name, level, activity and place. Narrow tiles drop the activity and place, then the
  outfit; long names end in "…" (the tooltip has everything).
- One toggle, a **feather** icon: lit when the character is in minimal mode, unlit when it shows
  the game page. It replaces the R/M badges, which said nothing at a glance.
- A slot with no character in game has a dashed tile: the last character's name and "Not in
  game" while its account is logged in, "Sign in / Not logged in" otherwise.
- No other buttons. Sign-in, Reconnect and the rest go in a context menu later (right-click), not
  as more buttons on the tile.

## Panes

No header and no controls: just the content, and the focus frame. What a pane shows is chosen
in the rail, for the focused pane: to change another pane, focus it first (two clicks, kept on
purpose; open question 12).

## Arranging

- **Drag a tile** onto another one: the two tiles swap places, and so do the panes showing them.
  If only one of them is on screen, its pane now shows the other. The focus stays on the same
  pane.
- **Hold Alt and drag a pane** onto another one (2 or 4 panes): the two panes swap what they
  show, as in Huntera Multiview, and their tiles swap too. While Alt is held, every pane shows a
  cover with the character's name in its corner nearest the middle of the panes (as in
  Multiview), so the drag doesn't reach the game.

The game pages are native views that take the mouse, and the window's own page can't draw over
them. So everything that has to go over a game page is drawn in the **overlay**: a transparent
view of its own (`overlay.html`) kept above the game views (as in Multiview). While
Alt is held (2 or 4 panes) it covers the panes' area with a clear cover per pane, showing only
the name, as in Multiview: the hovered pane gets a coloured border, the dragged one dims and the
drop target lights up. The games keep running and stay fully visible while the covers take the
drag.

Alt is watched on every game view's and the overlay's `before-input-event` (and passed on to
the page; the game doesn't use it), since any of them may have the keyboard, and on the window's
own page. Only keys count, as in Multiview: reading Alt from mouse events made the covers vanish
mid-drag on Wayland. Losing the window's focus counts as letting go of Alt, because the key-up
then goes elsewhere. If a drag ever swallows the key-up and the covers stay, tapping Alt clears
them. The window has no menu: with one, Electron shows the menu bar on every Alt. Development
keeps F12 for DevTools.

## Rail (left)

Top to bottom:

| Group                                                                               | Focused pane is minimal                                              | Focused pane is regular                                                 |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Insight** (Overview, Drops, Analysis, Loot presets)                               | A page of its own, in place of the panes (below)                     | Same                                                                    |
| **Game** (Game, Character, Hunt, Prey, Guild, Bestiary, Cyclopedia, Market, Social) | Our screens; **Game** greyed out                                     | **Game**: the page itself. Our screens greyed out (they're in the game) |
| **Party** (bottom)                                                                  | Live, all characters, in the game's party order (not the tile order) | Same                                                                    |

**Insight is a separate page, not a character's view.** It's about every character at once, so
it opens in place of the whole pane area, whatever the layout; the game pages stay loaded and
hidden behind it (the keyboard goes to the window). A tile, F1–F4, Ctrl+1–4, a layout change, a
Game item, × or Escape goes back to the panes as they were. The Game group isn't highlighted
while it's open. Insight is on top because it's the same in both modes. The Game group always lists every item and
greys out the ones the focused character's mode can't use (hover says why), so the rail never
changes size or moves the party when focus moves between a minimal and a regular pane.

- The rail shows labels. « at its bottom shrinks it to icons (hover shows the label), » brings the
  labels back. Only the player does this: changing the layout never collapses it.
- The layout, the rail's state and the tile order are remembered between starts
  (`workspace.json` in the data folder).

## Settings

⚙ at the right end of the tile row opens the Settings window. Escape, × or a click in the dark area
around it closes it.

Every window over a darkened area (Settings, "Close the app?", a pane's own) closes on a click in that
area, doing what Escape does, never confirming (`components/closeOnBackdropClick.ts`). A drag that
starts or ends inside the window closes nothing. What was typed or arranged and not saved is lost,
as with its Close button.

- Pages on the left, and on each page a list of switches and choices, written by hand
  (`overlay/settings/`, [adding-a-setting.md](guides/adding-a-setting.md)). Values are saved in the
  data folder.
- The window is a modal drawn in the overlay (see Arranging): it covers the whole window and
  dims it, the game pages keep running underneath, and it has the keyboard while open. Closing it
  gives the keyboard back to the focused pane.
- Tile menus and any other menu that may open over a game page go in the overlay too, once they
  have items.

## What the panes demand of the code

- **Native views.** A regular character's game page is a `WebContentsView`, drawn above the
  window's page. The window marks the area the page covers in its pane, measures it
  (`ResizeObserver`, and again whenever the panes change) and sends the rectangles; main places
  one view per regular character (`GameViews`). A regular character off screen, or behind the
  Insight page, keeps its page loaded and hidden; a character switched to minimal
  closes it. The focus frame is drawn _around_ the view (padding), never over it.
- **Focus and keys with native views.** A click in a game page (`before-mouse-event`, not the
  `focus` event: a page also takes the keyboard by itself when it loads) focuses its pane. The
  keyboard follows the focused pane: into its game page, or back to the window for our own
  screens. A click on a tile (or F1–F4), a layout button, Ctrl+1–4 or the feather back to the
  game page asks for this again even with the focus unchanged, as the keyboard may be left on the
  window; a page still on its way to the screen takes it once placed. F1–F4 are taken from the
  page; Alt is passed on and also reported.
- Each game view loads the site in its slot's own saved partition (`persist:slot-1` to
  `persist:slot-4`), so a sign-in survives a restart. Once a character is in the game, its
  tile shows its real name, level, vocation, health, mana and hunt, read from the page's own
  socket (`PageTap`), at most four times a second. The party list shows the game's party (the
  focused slot's, else the first in the game's), or the character alone when solo.
- **Window size.** 1920×1080 is the standard: everything should look its best there.
  1600×900 is the preferred low end: it must still look right. 1280×720 is the absolute
  minimum: small flaws are accepted. At 1280×720 four tiles get ~180–215 px each, so they drop
  the activity and the outfit.
- **Small views.** Every minimal screen and Insight view must look right in a quarter of
  1600×900 (~670×410) and stay usable in a quarter of 1280×720 (~515×330). Use CSS container
  queries on the pane, not the window.
- **Zoom.** A game page is zoomed to 1 in one pane and to 0.5 in two or four (as in Multiview),
  so it lays out as on a screen twice the pane's size and the whole game fits. A navigation
  resets a page's zoom, so it is set again whenever the page loads.
- **Menus over native views** go in the overlay view, never in the window's page.

## The window's buttons

The app window has no title bar (`titleBarStyle: 'hidden'`); Electron puts the system's own
minimize, maximize and close over the right end of the top row (`titleBarOverlay`, in
`src/main/index.ts`), in its colours and height. Which buttons, where, and what they do is the
system's: nothing of ours draws or handles them.

- The top row moves the window: `[-webkit-app-region:drag]` on it, `no-drag` on every control in
  it. A new control there needs `no-drag` too, and so does a backdrop that covers the whole window
  (the context menus).
- That holds only within the window's own page: the overlay view can't clear the row under it (its
  `no-drag` counts for nothing there). So while the overlay has a modal up (Settings, "Close the
  app?"), main tells the window (`shell:modal-changed`) and the row stops being draggable.
- The tile row keeps clear of the buttons with the `titlebar-area-*` CSS variables.

## Alternatives considered

- **The rail shrinking to icons by itself in split layouts.** Surprising: the player decides
  when to give the space up. Dropped after trying it.

- **A header in every pane** (name, view menu, mode switch). Too much in one place, repeated four
  times. Dropped after trying it in the prototype.
- **Tiles that move a character into the focused pane.** Confusing: clicking a tile should go
  to that character, not rearrange the screen. Dropped after trying it.
- **An off-screen character replacing the pane used longest ago.** Unpredictable for someone new:
  a pane they weren't looking at changed. Replaced by swapping with the focused pane.
- **R/M badges and pane numbers on tiles.** Meaningless without a legend. Replaced by the Minimal
  toggle and the tile order.
- **Disable game buttons in regular mode** instead of collapsing them. Noise.
- **Three panes** (one large and two stacked; two over one centred; three columns). Tried in the
  prototype and dropped for now: either the panes don't line up or a quarter of the space is
  empty. One large pane with 2 or 3 small ones may come back later.
- **A separate "▦ All" grid view.** The 4-pane layout does the same job.
