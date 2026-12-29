# Route

`screens/hunt/route/HuntRoute.svelte`, the game's "Hunt route" tab (FAL-141). The route is the
server's: `hunt-route { stops: [{ huntId, tier }], active }` comes by itself after `authenticate`
(`active`: the running route's stop), `hunt-route-run` while one runs (`run.leader` names whose
route a party member follows). Opening the page sends nothing. A spinner shows until the route, the
laps and the character's views are all in. The table has a row for every monster, so it opens with
the first 20 and adds the rest in batches (`BestiaryTable`); off-screen rows aren't laid out.

- **Layout** (the user's pictures; by the window's width, the nav open): the route is the ten places
  (the first five required, each with its hunt's face, name, difficulty and Remove) and the lap
  times. Cards are as many a row as fit at 8.75rem, five at most.
  - From 1796px (94rem of pane): the route a third, never under four cards, the table beside it;
    the lap times under the cards. Four cards a row, five from 2480px.
  - 1268 to 1795px: the table below; cards and lap times in halves (3 a row, 4 from 1456px).
  - 772 to 1267px: cards in two columns (1–5, 6–10), the lap times in one column beside them.
    Narrower (a small pane), one over the other.
  - The lap times' three parts are one column at every width, in that order.
- **Lap times** (`RouteTimeline`), in three parts; a "loop" is one lap of every stop added up.
  - `RouteSummary`: whether it runs, the loop's time, stops out of 10, and while running the time
    elapsed and left in the loop.
  - `RouteOverview`: a segment a stop, as wide as its share of the loop, the done ones filled and
    the walked one filled to `lapAt`/`lapTotal`.
  - `RouteProgression`: the stops with done, current or pending, picture, share and time; the
    walked one opened with its bar and time elapsed. Its header says elapsed / total of the loop.
    A stop's lap is the one this app measured on its difficulty; unmeasured it shows "—", no loop
    total or share is said, and the segments are equal. The walked lap's elapsed time counts from its
    start (`lapStartedAt`, set when `hunt-route-run` is heard at `lapAt` 2 or less); joined half way
    it is "~" from the measured lap. A party member sees the leader's run, with their own lap
    times. Nothing is sent.
- **The table** (`BestiaryTable`), a row a monster of every hunt: picture,
  name over its hunt (a green dot on the one being hunted), progress ("4 ★ → 5 ★", with the Bestiary's star, the kills
  into that step out of its size as the Character screen's window counts, a bar), **In hunt** and
  **On route**. Under 38rem of its own column the progress goes under the name. A click adds the
  row's hunt at its last open difficulty; the row says why it can't ("Selected" after the monster's name when on the route, closed by the
  operators, or the route is full), those on the route and closed ones grayed. A route hunt is
  counted on its difficulty there. The toolbar's search keeps the rows whose monster's name matches,
  and every row of a hunt whose name does (`filterBestiaryRows`). It looks at the rows only: a monster
  the hunt has on another difficulty than the row's gives none.
- **Order**: a button by the search field (`RouteSortMenu`, a `ToolbarMenu` as the list view's filter)
  opens **Sort by**, **Direction** and the **Selected route on top** switch, with a dot and border
  when not on Default or the switch is off. Display only, nothing is sent; kept for the whole app
  across restarts (`settings.json`, `routeSort`, not in the Settings window).
  - **Default** (`listBestiaryRows.ts`), one fixed order (Direction is off): by "On route", or
    "In hunt" where that is all a row has, shortest first; rows without a time after, fewest kills
    left first.
  - **Avg. lap**, **In hunt**, **On route**, **Kills to next tier** (left to the next bestiary stage)
    and **Monster name** (A–Z when ascending), by `sortBestiaryRows`: rows without that value go last
    in both directions, and they and equal rows keep the default order.
  - **Selected route on top** (on by default, works with every sort, Default too): the rows of the
    hunts on the route in the cards (set up, running or not, unsaved changes included) come before
    the others, each group in the chosen order, rows without a value last within their group. Only
    the character's own route counts: a party member following a leader gets their own saved route
    on top, not the leader's. Stored as `isRouteOnTop`.
- Kills come in `bestiary-progress`; a monster's `killsRequired` from the Cyclopedia when the app
  has it, else the message's.
- **Avg. lap** is the hunt's measured lap (not the time still needed), on the row's difficulty, which
  it names; "—" where none was measured on it. Under 44rem of table it is a line under the hunt.
- **In hunt** is killing time on that map alone, none shown without data:
  - from **measured laps** where the hunt has some on the row's difficulty: kills left ÷ kills a lap, rounded up, times a
    lap's time (said with the laps);
  - else from the kills over the time spent there, after 5 minutes counted (`MIN_RATE_MS`).
- **On route**, for hunts on the route: rounds needed × a round's time, a round being the sum of
  every stop's average lap, and the rounds the kills left ÷ the monster's kills in a round (all
  stops that have it), rounded up. Blank while any stop has no lap on its difficulty. The moves
  between stops aren't measured, so it runs a little short.
- **Laps** (`main/killRates/LapCounter`): only a route tells them: `hunt-route-run`'s `lapAt` of
  `lapTotal`, then `changing`. A lap counts when heard from its start to its end, without a minute
  of silence; `changing` partway round (the route edited) doesn't. A hunt walked outside a route
  has no lap, so only the minutes (also where the laps are of another difficulty). The last 20 weigh most; another difficulty starts afresh.
- **The rate** (`main/killRates/KillRateKeeper`): while hunting, in either mode, the bestiary
  counts that rose over the time heard there (and over each lap), by character, hunt and species,
  in `kill-rates.json`. Past 2 hours in a hunt the older kills weigh less. Read with
  `hunt-rates:view` as Adventures opens and kept (`stores/huntKillRates`), so the Route page is never
  drawn without them; nothing is sent to the game. **It's rough:** solo and party, level, gear and
  bonuses are all one figure, as are difficulties in the minutes; only what this app heard counts.
- **Messages, one a click** (`main/game/hunt/createHuntRouteMessage.ts`): every add, remove or
  difficulty change sends the whole `set-hunt-route { stops }`, taken as made; the server answers
  with `hunt-route`. `start-hunt-route` (both shapes also in recordings); `stop-hunt-route` (from
  the game's code).
- **Start route** is off, saying why, as in the game (`shared/huntEntry/readRouteStartBlock.ts`):
  not premium, under five hunts, a party member, or out of the city and not on one of the route's
  hunts.
- **While it runs** it is edited as in the game: changes stay here until **Save route** (one
  `set-hunt-route`) or Discard, it keeps five hunts at least, and removing the hunt being walked
  says that saving moves the route on. Without changes the button is "Stop route".
  We don't have "Add to route" on a hunt's details.
- **Leave hunt** stands beside those buttons while the character is in a hunt (the same button as
  in the hunt's details, one `leave-hunt`), to get back to town for another route.
- **Order of the stops:** a card is dragged to another place, or moved by the arrow keys while
  focused (`moveStop.ts`), the ones between shifting over, as in the game. While dragging, the
  whole card follows the cursor and the cards show the order a drop would give, with an empty spot
  where the held one lands (`listRoutePlaces.ts`, `RouteSlots.svelte`). The route has no holes, so
  over an empty place the spot is at the end; off the cards the old order is back. One drop or key
  press is one `set-hunt-route`; while running it waits for Save route. The server keeps the hunt being
  walked and answers with its new place, so only what comes after it changes (seen in recordings
  after removals, not after a pure reorder).
- A start has no warnings for blessings or gold, as [Starting a hunt](hunt-details.md#starting-a-hunt).
