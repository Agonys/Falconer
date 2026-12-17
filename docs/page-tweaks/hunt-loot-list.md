# Hunt loot list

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
