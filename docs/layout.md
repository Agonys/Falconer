# Layout

## The model

The window shows 1, 2 or 4 **panes**. Each pane holds one character, in that character's own
mode: a regular pane shows the game page, a minimal pane shows our screen. One pane at a time
has the **focus** (a coloured frame). Click a pane or press Ctrl+1–4 to focus it.

**The tiles pick who goes in the focused pane. The rail picks what the focused pane shows.**

```
 1 pane                                     2 panes (side by side, or one above the other)
┌───────────────────────────────────────┐   ┌───────────────────────────────────────┐
│ [Knight R①] [Druid M] [Pala M] [Sorc R]│   │ [Knight R①] [Druid M②] [Pala M] [Sorc R]│
├─────┬─────────────────────────────────┤   ├────┬─────────────────┬────────────────┤
│rail │ Knight · R · Game ▾        ⇄    │   │rail│ Knight·R·Game ▾ │▌Druid·M·Hunt ▾ │
│     │                                 │   │    │                 │▌               │
│     │   game page / our screen        │   │    │  game page      │▌ our Hunt      │
│     │                                 │   │    │                 │▌ screen        │
│Party│                                 │   │Party                 ▌ (focused)     │
└─────┴─────────────────────────────────┘   └────┴─────────────────┴────────────────┘

 4 panes
┌───────────────────────────────────────┐
│ [Knight R①] [Druid M②] [Pala M③] [Sorc R④]│
├──┬─────────────────┬──────────────────┤
│ic│ Knight·R·Game ▾ │ Druid·M·Hunt ▾   │
│on│  game page      │  our screen      │
│s │─────────────────┼──────────────────│
│  │ Pala·M·Session ▾│▌Sorc·R·Game ▾    │
│  │  our screen     │▌ game page       │
└──┴─────────────────┴──────────────────┘
```

Layouts: **1**, **2 side by side**, **2 stacked**, **4**. The picker is in the tile row.
Falconer saves, per layout, which character is in which pane and what each pane shows.

## Tiles (top row)

- One per character, up to 4: outfit, name, level, activity, mode badge (**R** / **M**), and a
  dot with the number of the pane it's showing in (if any).
- Clicking a tile puts that character into the focused pane. If it is already in another pane,
  the two panes swap.
- The mode switch (⇄) is on the tile and in the pane header. It applies to one character.

## Rail (left)

Top to bottom:

| Group                                                              | Focused pane is minimal          | Focused pane is regular                                                                                                   |
| ------------------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Insight** (Session, Drops, Analysis, Loot presets)               | Opens in the pane                | 1 pane: a side panel next to the game. 2/4 panes: the pane shows it instead of the game (the game stays loaded behind it) |
| **Game** (Hunt, Prey, Guild, Bestiary, Cyclopedia, Market, Social) | All items, each opens our screen | One item, **Game**: the page itself. The rest is in the game                                                              |
| **Party** (bottom)                                                 | Live, all characters             | Same                                                                                                                      |

Insight is on top because it's the same in both modes. In split layouts you click between panes
often, and only the Game group below it changes when focus moves from a minimal pane to a regular
one. Nothing above it moves.

- **1 pane:** the rail shows labels.
- **2/4 panes:** the rail shrinks to icons and gives the space to the panes. Hover shows the
  label. The rail can be pinned open.

## Pane header

`name · mode · view ▾ · ⇄`, 24 px. The view menu changes what any pane shows without focusing
it first. The rail is the faster way to do it for the focused pane.

## What the panes demand of the code

- **Native views.** A regular pane's game page is a `WebContentsView`, drawn above the HTML.
  The window measures each pane's body and sends the rectangles; the main process positions one
  view per regular pane. The focus frame and header are drawn _around_ the view (padding), never
  over it. A click into a game page focuses its pane (`webContents` `focus` event).
- **Small views.** Every minimal screen and Insight view must work down to ~640×360 (a quarter of
  1440p). Use CSS container queries on the pane, not the window, so a screen has a compact form
  in a small pane.
- **Zoom per pane** for regular panes, so the game fits a quarter, as Multiview does.
- **Menus over native views** still need care (see `architecture.md`).

## Alternatives considered

- **Disable game buttons in regular mode** instead of collapsing them. It's noise, and it hides
  which things still work in regular mode (Insight).
- **A separate "▦ All" grid view.** The 4-pane layout does the same job.
- **No rail in split layouts, only pane headers.** It works, but the rail is faster for the pane
  you're working in, and the party panel needs a home anyway.
