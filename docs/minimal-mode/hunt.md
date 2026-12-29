# The Hunt screen

Adventures' Hunts page, with its three sub-tabs: **List**, **Analysis** ([below](#analysis)) and
**Route** ([route](route.md)).

The list (`screens/hunt/list/HuntList.svelte`) is a grid of tiles, one per hunt in the game's order, each with
the name, at most two monsters' outfits from the library (hover names them) and a "+X" for the
rest, then the player's records
(`bests.solo`, and `bests.party` when there is one: XP/h and gp/h, a loss in red). Clicking a
tile opens that hunt's details.

Each tile has a star that marks the hunt as a favourite of the character, or unmarks it. The
favourites are the game's own (`hunt-favorites`, sent by the server, kept per character), so they
match regular mode. One click sends one `set-hunt-favorites` with the whole new list; the game may
not answer it, so main takes the choice as made (`createHuntFavoritesMessage`). The star can't be
clicked until the game said the list (a list built without it would replace the favourites), nor
outside the game. With favourites, the list starts with a **Favourites** section and goes on with
**All hunts**, where each favourite stays in its place, its star filled. The search applies to
both, and so do the filter and sorting; with no favourite matching, the section is gone
(`pickFavouriteHunts`). Analysis has no stars.

In the list view, a button by the search field (`HuntFilterMenu`) opens a menu, its dot and border
showing that something is on. **Filtering**: only hunts with the character's own record.
**Sorting**: the game's order (default), best XP per hour or best profit per hour (`arrangeHunts`);
hunts without a record go last, in the game's order. Both read the records the menu names, solo
(default) or party, since a tile shows both. They add to the search; when the filter alone leaves
nothing, the list says so and offers to clear it. Each character keeps them until its next switch
to minimal (`stores/huntFilters`), and nothing is sent to the game.

Above it, while the character is in a hunt, a bar names it (`CurrentHunt`) and opens its details,
where "Leave hunt" is.

One bar (`HuntToolbar`) holds the List / Analysis sub-tabs and the search field, and stays at the
top while the rest scrolls. The search keeps the hunts whose name, or any monster's name (the ones
behind "+X" too), has what was typed, whatever the case (`filterHunts`), in both views (the Route
page filters its table by row, [route.md](route.md)), and says
"No hunts match." when none does. Each character keeps its own query until its next switch to minimal
(`stores/huntSearches`). The map's Space doesn't count while typing there. Ctrl+F (rebindable, shown at the
field's end) focuses it and selects its text ([layout.md](../layout.md#search)); Escape clears it, and leaves it once empty. Each view keeps its own scroll: switching
away and back, or coming back from a hunt's details, shows it where it was left.

The data is `hunt-catalog`, which the server sends by itself 1–2.5 s after `authenticate` (seen
in the recordings, on the page's socket and on ours), so the screen asks the game for nothing.
Our socket's list is kept on its connection, also after it closes, and by the window
(`stores/ownViews`), so the screen draws it at once when opened again. `portrait` is the index of the
one monster the game shows as a hunt's face: the tile draws it first.

## Analysis

`screens/hunt/analysis/HuntAnalysis.svelte`, from the same data as the list: only the player's
records, so only hunts with one are ranked. The bar gets a **Solo / Party** switch, which applies
to the rankings, the chart and the selected hunt's records. Until clicked it follows the character:
**Party** while in a party (two members or more), else **Solo** (`analysis/readHuntMode.ts`). A click
holds until the analysis is left (another view or screen; a hunt's details don't count).

- **Rankings** (`HuntRanking`): best profit per hour and best XP per hour, each scrolling on its
  own, a row being the rank (its place among all records, also while searching), the hunt's face
  monster, name and number. Hovering a row marks that hunt in both.
- **Selected hunt** (`HuntSummaryPanel`): the one clicked (until then the most profitable): its
  records, each monster with the XP it gives, the possible loot and "Open details".
- **Chart** (`HuntChart`, plain SVG), under the rankings and as wide as both: XP/h across, gp/h up, one point per hunt. The best 5 of each
  ranking and the selected one are drawn as their monster, the rest as dots.

From 56rem of pane width the selected hunt sits left of the rankings and chart, else under them,
so picking a hunt never moves what was clicked; the rankings stack under 30rem. The rankings have
a fixed height, so searching or switching doesn't move the chart.

Clicking a row or a point selects that hunt and, like opening the details, asks the game for the
Cyclopedia only when none is known (the monsters' XP): at most one `cyclopedia-request` per click.
The details' "All hunts" comes back here. Each character keeps its view, switch and selection while
the app runs (`stores/huntAnalyses`).
