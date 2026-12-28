# The Bestiary screen

The Bestiary screen (minimal mode only, `screens/bestiary/`), a switch between **Bestiary** and
**Bosstiary**. What each character's screen shows is kept until its next switch to minimal
(`stores/bestiaryPages`). The data comes in the `sheet` view, the monsters' statistics
from the Cyclopedia.

- **Messages, each from one click:** the rail's Bestiary, or a monster's picture or name in a
  hunt's details, sends one `cyclopedia-request`, only while the app has no Cyclopedia; the switch
  to Bosstiary one `bosstiary-request`, each time, since the game never sends the bosses by itself; a
  boss's "Default" one `bosstiary-pattern`, a stage's "Unlock" one `bestiary-unlock` (below). Opened any other way (a reconnect), the screen shows a
  "Load" button instead of asking.
- **Progress:** entries completed and the three bonuses, as `bestiary-progress` says them
  (`completed`, `total`, `bonusPercent`, `damagePercent`, `bossLootPercent`).
- **Tiles:** all the monsters, the nearest to their next stage first (the game's own default order).
  At their left, a menu with the search by name and the categories (`bestiaryClass`) with how many
  monsters each has; under 520 px of pane the categories are a dropdown above the tiles. Menu and
  tiles scroll apart.
- **An entry is counted as the game's Cyclopedia does** (`bestiaryEntry.ts`): always towards the
  stage after the last one unlocked, even with the kills past it (53,172 / 20,000, in green). The
  Character screen's Bestiary window counts as the game's tracker, which goes on to the stage the
  kills have reached, so the two can differ for a stage left locked, as in the game.
- **Details:** the stages up to the fifth, or one past the next to unlock
  (`listBestiaryStages.ts`: every fourth gives damage, the others experience, the fifth boss loot
  too), core stats, damage taken and loot by rarity. Core stats, resistances and its hunting spots
  share a row; the hunts scroll in the row's height, and under 600 px of pane take a row of their
  own. They are the hunts it is in, found as on the Prey screen, each a link to that hunt's
  details on the Hunt screen, which sends nothing.
- **Unlock:** a complete stage's card has a button with its gold cost; one click sends one
  `bestiary-unlock` (`{ monsterId }`, the species key). No price is sent: it is worked out as the
  game's Cyclopedia does (`shared/bestiary/bestiaryUnlockCost.ts`: the stage's kills before it ×
  experience (40 at least) × 0.05, to the nearest 100), which matches the recorded 1,575,000,
  3,150,000 and 1,725,000. It is off while the gold carried is short, saying so (the game's page
  doesn't check; the gold carried is what paid in the recordings), and while an answer waits
  (5 s at most); a double-click's second half is ignored. Main sends nothing for a stage it doesn't
  count as complete and paid for.
- **The answer** is only a `system-message` ("Bestiary stage … unlocked for … gold"): the stage,
  the bonus and the gold paid are taken from it (`handlers/bestiaryUnlock.ts`), as
  `bestiary-progress` and `inventory-delta` only follow with the next kill or loot. Its refusals
  ("still needs … kills", "not enough gold") are read from the game's translations, not from a
  recording, and shown on the card; a refusal not listed shows as "No answer from the game".
- **Track** adds the monster to the Character screen's tracked ones (`trackedMonsters`, ours);
  **View hunts** opens the Hunt screen's list searched for its name. Neither sends anything.
- **Bosstiary:** the three bosses killed most, then the others by kills, each with the kills left
  to its next star. "Default" is how many of its open stars are lit on each run, for better drops;
  the run pays for them (points and gold, `listBossDefaults.ts`, read from the game's code) when it
  starts. The game answers with the whole `bosstiary`; until then (5 s at most) no other choice goes
  out. The game's "Run" and "Boss" action bars (`bosstiary-presets`) aren't here.
