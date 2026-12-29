# The Map screen

The Map screen (minimal mode only, `screens/map/`) draws our socket's `WorldMap` (`src/core/map`):
the terrain's walkable and blocked tiles from `scenario-terrain` (sent once per terrain and
connection, before `instance-enter`), the player's floor, the creatures from
`creature-appear/move/health/disappear`, and the party from `party-update`. Stairs, ladders and
holes are yellow, as on the game's minimap: the appearances with automap colour 210, read from the
game's own appearances file at runtime (`readFloorChanges`, in the background about 3 s after the
character is in, so it never delays a connect; the terrain is built again with them when they
arrive, `WorldMap.setFloorChangeIds`; checked against every floor change in
the recordings). Creatures glide on the window's own clock (`CreatureMotions`), since their
batches come late.

The boss of a fight (`daily-boss-fight`'s `creatureId`, until the fight ends, `daily-boss-victory` or
another instance) has a skull on its red square (`drawSkull`, our own shapes) and a health bar above
it, drawn over every creature and also at 100%; both keep a minimum size when zoomed out. The server
sends `daily-boss-fight` only at the fight's start and end, so a socket that joins mid-fight (a mode
switch, a reconnect) is never told. In a `boss-<id>` room it then takes the monster named as the boss
(`dailyBossName`), once it has lost health: at full health the fight may not have begun.

The game's boss bar floats at the top centre of the map (`screens/map/BossPanel`): the name, the time
left and a health bar, only while the boss is fought. A fight joined late has no time left: nothing
says it.

The camera (`MapCamera`) follows the player until the map is dragged by hand; then the view stays
where it was dragged (still showing the player's floor). The **Follow** button, above the zoom
buttons, is lit while
following; clicking it, or pressing Space (rebindable), follows again (clicking it while lit changes nothing). Each character has its own camera (dragged spot, Follow and zoom, `stores/mapCameras`, by character
name: it goes with the character to any slot or account),
kept until the character's next switch to minimal, so it is the same after another screen or character; another terrain
follows the player again. Space counts only for the focused pane's map, not while typing or under
Settings, and it never presses a focused button. Display only: nothing is sent to the game.

The **zoom** alone is also kept across app restarts and mode switches, per character name
(`settings.json`, `mapZooms`, not in the Settings window; `stores/mapZooms`), saved half a second
after it stops changing. The dragged spot and Follow are not: they start over.

**Visibility** (beside the legend) chooses what is shown on top of the map, one choice for the whole
app, kept in `settings.json` (`mapOverlays`, not in the Settings window). A new element is a key in
`shared/settings/mapOverlays.ts` and its drawing in `MapScreen`. It also has **Set up skills…**, the
way to the [skills window](../skill-configurator.md) without the dock.

**Dispatch loot** (shown by default) is the Character screen's button and window
([character](character.md)), in the middle of the map's bottom edge, on top of the skill dock,
or at the bottom when the dock is hidden. It shows once the terrain and the character's sheet are
known.

The **skill dock** (shown by default) is the window's slot bar at the bottom of the map, "Dispatch
loot" above it, Follow and the zoom buttons beside it; a map narrower than 28rem gives it the whole
width, under them. It shows once the terrain and the action bar are known. A spell's picture fills
its slot, with the slot number written over it (FAL-152; runes and potions keep their item's size,
and the skills window is unchanged). A slot whose rule is off
is dimmed, with a gray diagonal stripe across it (the window's bar only dims it). A click on a slot
opens the skills window on it and sends nothing to the game. **Shift + click** on an action turns it
on or off instead, as one `set-action-slot` with the rule otherwise unchanged; on an empty slot, a
locked action or a managed bar it is a plain click. A press that moves 3 px or more does nothing:
the dock doesn't reorder and the map doesn't move. Hovering (or focusing) an action shows a small
tooltip: its name, "Off", its conditions one a line, and which slot goes first when it is blocked
(the window's bar keeps the browser's own). In a very short map the boss bar is drawn over them.

A slot that is cooling down is shaded, as on the game's page: the shade is swept away clockwise
and the time left is written on it (`1.4`, `42`, `4:05`; past an hour `1:30`, h:mm). Using one
action shades every slot of the groups it shares
([skill-configurator.md](../skill-configurator.md#cooldowns)). Only the dock shows it, not the skills
window.
A turned-off slot shows no cooldown (decided 2026-12-25; the game's page shades it too).

**Vitals and hunting controls** sit left and right of the skill dock (FAL-144). Where the three
don't fit side by side (a map narrower than 52rem) the two panels share a row under the dock.

- The vitals: health and mana with what a tick gives back (`player-stats`' `healthRegen`,
  `manaRegen`) and the magic shield over the mana, experience into the level, and stamina with a
  gold strip for the free hunt session left (`huntSessionRemainingMs`). The game's "+" (buy
  stamina) is left out.
- The controls: the action set (switching only; saving and clearing are in the
  [skills window](../skill-configurator.md#action-sets)), the target, Kite, the stance (Full defense,
  Balanced, Full attack) and the distance: 1 is chasing, 2 to 4 hold that many tiles. Kite works
  only from 2. Names, limits and titles are the game's own, read from its script; the icons are ours.
- A click sends one `battle-settings {settings}`: the settings the game last said, whole, with that
  one thing changed (`createBattleSettings`). Following a member is
  `targetStrategy: "follow-party-member"` with `followPlayerId`. The server sends no
  `battle-settings-update` back, so once sent they are taken as in use, as the game's page does
  (`BattleService`). It answers entry and a switch of action sets with that message.
