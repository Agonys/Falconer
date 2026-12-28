# Insight

Insight's pages show every character at once, in both modes.

## Overview

Per character: XP, profit, waste and balance per hour and in total, capacity, damage and healing
by spell, rune, weapon or ammo (with the game's pictures from the [library](library.md)), and the
party's kills (`screens/insight/overview/`).

- **Auto attacks** count under the weapon held when they hit, so each weapon swapped to gets its
  own row, and swapping back adds to the first. A rod's or wand's row is the projectile it did the
  most with; its other shots show by projectile. A bow's or crossbow's shots are a row per ammo.

- **Party panel** (parties only; a character alone is just its card): tiles for hunt time (with
  its start time), balance, XP, profit and waste, each total with its rate per hour. Money is
  our characters' only; each counts since its own moment, so the party's rate is the sum of their
  rates. XP is the whole party's, over the tally that counted longest.
- **Damage share:** one bar over every member, strangers too, from the party list's `damage`
  counters, ordered by member id so segments keep their place and colour.
- **Kills** (beside them): total and per hour, then a row per species (picture, name, rate, share
  as a bar, count), scrolling when long. Rates are over the longest tally, so they jump with the
  bestiary counts (below).
- **Layout** (`overviewLayout.ts`): cards stay about 420 px or wider; columns follow the number
  of our characters, so four are 2×2 or 4×1, never 3+1.
- **Card:** HP and mana side by side, stamina (with "×1.5" under the Twitch boost) and capacity,
  then the level bar, then rates and damage or healing by source.
- **Session left** (hourglass by the Watch button): `player-stats.huntSessionRemainingMs` (a
  number of ms, as the game's own code checks it; null in the city; the catalog shows a string
  only because the recorder redacts keys containing "n") plus the time the message
  came, kept as `SessionState.huntSessionEndsAt`. The game sends a number to free accounts while they hunt and null to premium ones
  (its tooltip: "Free hunt session: … left"; "premium hunts have no session limit"). The tooltip
  says free or premium from `prey-state.premium`, which comes right after `welcome` (kept as
  `SessionState.isPremium`: `false`, then `true` once Premium is bought, without a new
  connection). Only our own characters have it, not strangers in the party.
- **Hunt clock:** what starts a character's counts, and "current session" on Drops. A free account
  gets `hunt-analyzer-session` on entering a hunt; a premium one gets `hunt-analyzer-update` every
  second or two instead, never the session (seen 2026-12-26). Both carry `startedAt` and
  `durationMs`, and a new `startedAt` starts the counts again. The update's totals (XP, loot, waste,
  supplies, damage taken) aren't read: the counting is our own for both. An update that comes in
  the city doesn't bring the hunt back.

## Kills per party

From `bestiary-progress`, not from creatures seen dying: each character's message gives its
absolute bestiary counts (the first after `welcome` lists every species, later ones only what
changed). What a count rose by during the hunt is that many kills.

A party's kill raises every member's count, so ours in one party each count the same kills: the
party's are the most any of ours counted per species, never the sum. A repeated message or two
connections of one character add nothing, the counts being absolute. In the recordings, after the
first minutes the server sends each connection its counts only every minute or two, in one jump,
so the four drift apart between updates and agree again after; the most recent is the highest.
Each species' picture is the outfit `creature-appear` showed for that name.

## Loot presets

Sets up loot for every open character from one page, without switching characters, in both modes
(`screens/insight/lootPresets/`).

- **Source:** a character, its hunts (the current one first, then the game's favourites; a dropdown
  in a narrow window), each with its first
  monster and the number of items its preset lists, and the chosen hunt's loot preset, with every difficulty's items at once
  (no difficulty tabs here; a hunt's details keep theirs): the same component and
  messages as under a hunt's details ([minimal-mode/hunt-details.md](minimal-mode/hunt-details.md#loot-preset)).
- **Stars:** each hunt of the list has the character's favourite star, as minimal mode's Hunt
  screen ([minimal-mode/hunt.md](minimal-mode/hunt.md)); a regular character's goes through
  the game's `setHuntFavorite`. The dropdown only marks them.
- **Filters:** the depot's categories (an item's `slot` comes from the Cyclopedia; potions, ammunition
  and creature products as the depot has them) and imbuement materials. The bulk buttons act on the
  items shown; Export and Import on the whole hunt (at most 173 items a hunt
  in the recordings; one import takes 512).
- **Looks:** coins are left out (nothing about them can be set), rows of items not picked up are
  faded, every second hunt of the list is shaded. Search results go by rarity (common first; the
  one in the item's first hunt) and then name, and a result's hunts are in the game's order.
- **A setting belongs to the item:** a row says in how many other hunts it drops too.
- **Item search** goes over every hunt's loot and lists the hunts that drop each item.
- **Copy to** (one button per other open character; no "copy to all", one click is one message):
  one `import-loot-config` with the hunt's items that differ, Take and destination
  (`shared/dispatchLoot/planLootCopy`). A destination the target can't take (the shop, its guild
  bank) stays as the target has it, Take still copied, and the button says how many. Filters don't
  narrow a copy.

The settings are the server's, per character (the game's Export is "for your other characters").
Nothing is stored by us.

**Both modes.** Each slot's loot choices and hunt catalog come from whichever socket is in the game,
ours first (`main/game/dispatch/LootFeed`, `LootSetups`). A click builds one message
(`core/dispatch/createLootClickMessage`). In minimal mode it goes over our socket. In regular mode
the game's page sends it through its own methods (`page/game/sendLootMessage`:
`setAutoLootDisabledItemIds`, `configureQuickSellItem`, `importLootConfig`), so the page's state has
the change and it doesn't write an older list back. The server answers nothing to `set-auto-loot`
and `set-hunt-favorites`, so both are read from what the page sends
(`core/dispatch/applySentLootMessage`), its own clicks included. If the game's state isn't found
(the game changed), nothing is sent and the page says so under "Copy to".

## Drops

What the characters got, and whether any of it was good, for one or all of them, in both modes
(`screens/insight/drops/`). It reads what main kept and sends the game nothing.

- **Top row:** "Current session" (each character's current or last hunt, with its time) or "All
  history"; All or one character; item search. Both list only the characters open now; closed ones'
  counts stay kept.
- **Tiles** (character and period only, not the filters below): session gold (items at NPC price
  and coins), item value, coins picked up, notable drops (items of a rarity or higher, by rarity;
  the threshold is chosen in the tile, starts at rare, and is remembered in `workspace.json`).
- **Rates** (item value and coins, per hour): in a session only, each character's amount over the
  time its own hunt was heard, added up (as the Overview's party rates); none until a minute, and
  none over all history, whose time isn't known. The time shown is the longest of them: it is what
  we heard, so a hunt joined late or with the app closed for a while shows less than the game's.
- **Filters:** rarity badges with their counts, and an icon per category (a second click clears).
- **Table:** item, category, quantity, price each, total, who; by total value, highest first. A
  click on Item, Qty, Each or Total
  sorts by it (names A–Z, numbers highest first), a second reverses; an arrow marks it. Unknown
  prices stay last.
- **Latest drops** (a quarter of the width; a tab under 900 px): a row per item of the last 5
  minutes, latest on top, with who and how long ago. The character, filters and search apply;
  session or all history doesn't. Coins aren't listed here or in the table: they have their tile.

**What is recorded** (`main/drops/DropHistoryKeeper`, fed by `CharacterReporter` for both
sockets): each `loot-drop`, a stack the player picked up. In the recordings, 9 of 6,711 were of
items set not to be picked up (not explained; perhaps in flight as the box was unticked), and 744
of 775 non-coin ones showed in the next inventory change. Gold has no message of its own: coins
come as `loot-drop` items (gold 3031, platinum 3035 = 100, crystal 3043 = 10,000), and
`inventory-delta.gold` rises by their value.

- The message has no time or monster: the time is its arrival, and no monster is shown.
- **Rarity** is the one in the list of the hunt the character was in (the same item differs
  between hunts); its difficulties' own rarities aren't looked at. A session and "Latest
  drops" keep it per drop. An item not in the list has none: it is in the table but never notable.
- **Once:** the same `uid`, item and count from the same character within 10 minutes is the same
  drop (two connections of a character). The game reuses a `uid` only long after.
- A drop while Falconer isn't connected to the character is never heard.

**What is kept** (data folder), written 15 s after a change and when the window closes (a save that
fails is tried again a minute later, and at close), so a crash
loses at most that:

- `drop-history.json`: only the totals, character name → item ID → count.
- `item-catalog.json`, shared by all characters, only items that have dropped: name, rarity, NPC
  price and slot, plus `isCreatureProduct` / `isImbuementMaterial` (when true) for the category
  filters. Written only when something in it is new or changed.

So All history counts every copy of an item under one rarity, the latest a hunt's list said (a
list that says none doesn't erase it), and values it at the current price. An ID with no name shows
as "Item #<id>". Item stats aren't kept: tooltips show the game's Cyclopedia stats when the app has
them, otherwise name and price.

Current sessions and "Latest drops" are memory only: a restart starts them again.

**Never lost**: each file has a `.bak` copy and an unreadable one is set aside
([stored-data.md](stored-data.md#never-written-over)).

**The first shape** of `drop-history.json` (one file with a `characters` list) is converted at
start: rarities are summed per item, and the old file is copied to
`drop-history.before-conversion.json`.

In memory: single drops of the last 5 minutes only, at most 5,000; a hunt's heard time is added in
10 s steps, and a silence over a minute isn't counted.
