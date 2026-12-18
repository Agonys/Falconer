# Hunt report columns

## What the player gets

Settings → Game views → Hunt report columns (setting `gameViews.huntReportColumns`, on by default,
regular mode), as Multiview's HuntReportColumns: a **▥** button in the "Last hunt" report's header
switches the report between the game's one column and three.

- **Columns:** the head, stats and kills; damage and supplies; loot.
- **Kept per slot** in the page's `localStorage`. It starts in one column.
- **Window:** up to 1320 px wide, never wider than the view; one that would grow past the right edge
  is moved back.
- **Off** removes the button and puts the report back as the game draws it.
- Minimal mode is not touched.

## Where the code is

- `page/HuntReportColumnsController.ts`: the header button and the layout, in the game page.
- `page/reportColumns.ts`: moves the report's blocks into the columns and back. The game writes the
  whole body again on every report, so it is done again then.
- `page/getReportSectionKind.ts`: a section's kind by content, then by its title (English,
  Portuguese); in another language the first item section is the loot.
- `page/getHuntReportColumnsStyles.ts`: the CSS.

The page runtime it runs in: [page-tweaks.md](../../../docs/page-tweaks.md).

## Exports

`page/index.ts`: `HuntReportColumnsController`, started by `src/page/main.ts`.

## Depends on

- `@page/BaseController`, `@page/Logger`, `@page/PageSettings`
- `@page/dom/DomObserver`, `@page/dom/addStyles`

## Owns

- Setting `gameViews.huntReportColumns`.

## Tests

`tests/features/huntReportColumns/page/`, with a fake report: which block goes in which column,
the order put back, and the button and setting.
