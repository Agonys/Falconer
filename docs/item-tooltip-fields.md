# Item tooltip: everything that can be known about an item

The inventory for designing one universal item tooltip. Researched 2026-12-23; the game changes, so
check a value against the game before building on it.

## How sure this is

- **Read in the game's code:** its tooltip's lines, order, wording and conditions (site scripts and
  stylesheet, fetched with `pnpm find-in-game`), and the validator that lists an item's fields.
- **Seen in messages:** fields, types and values from 129 recordings (1,370 different items).
  "Not seen" means the code allows it and no recording has it.
- **Read in the appearances file** (the library's copy): item descriptions.
- **Not checked:** what either tooltip looks like on screen (no screenshot, no hover), and nothing
  was read from the running game. Wording is the English one; the game also has pt-BR, es and pl.
- **Inferred** is marked where a statement is a reading of code, not something seen.

"Ours" says whether Falconer's tooltip showed it **before FAL-91**: **yes**, **no** or
**differs**. What it shows now: [item-tooltip.md](item-tooltip.md).

## Where the data comes from

- **Full item** (this item or stack): `player-inventory`, `inventory-delta`, `loot-drop`,
  `loot-add`, `loot-update`, `depot-update`, `account-chest-update`, `trade-session`, `death-film`.
- **Catalog item** (the kind, as new): `cyclopedia-catalog`, `market-items`, `shop-offers`,
  `valuables-offers`, `hunt-catalog`, `arena-catalog`, `quest-status`, `daily-boss-*`, and
  `chat-message`'s `rareBossDrop.stats`.
- **Lists by item id:** `item-requirements`, `item-values`, `imbuement-materials`, `market-items`,
  `analyzer-values`, `loot-destinations`, `auto-loot-update`, `quick-sell-update`,
  `proficiency-state`.
- **Written in the game's code, not sent:** descriptions (appearances file), forge tier effects,
  potion and rune effects and requirements, ammunition levels, addon, mount, key and special-item
  notes.

## Identity and type

| Field (data)     | Type and values                                                                                                          | Source                               | Game's label                                | Ours                         | Example        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ | ------------------------------------------- | ---------------------------- | -------------- |
| `name`           | text, lower case; longest seen 29 characters                                                                             | every item message                   | title                                       | yes (`3 × name` for a stack) | `tower shield` |
| `itemId`         | number (236–44749 seen); also picks the icon                                                                             | every item message                   | none (icon)                                 | icon                         | `3428`         |
| `uid`            | number: this very item or stack                                                                                          | full item                            | none                                        | no                           | `3422082`      |
| `equippedItemId` | number: the look while worn (rings, boots)                                                                               | full item                            | none (icon)                                 | icon                         | `3086`         |
| `slot`           | `helmet`, `amulet`, `weapon`, `armor`, `shield`, `ring`, `legs`, `boots`, `ammo`, `backpack`; `null` or absent: not worn | full and catalog item                | none, but drives other lines                | no                           | `weapon`       |
| `attackSkill`    | weapon type: `sword`, `axe`, `club`, `distance`, `fist`; absent on a weapon: wand or rod (inferred)                      | full and catalog item                | none                                        | no                           | `axe`          |
| `twoHanded`      | true or absent                                                                                                           | full and catalog item                | `Two-handed` / `One-handed` (weapons)       | differs: only `Two-handed`   | `Two-handed`   |
| `category`       | market category 1–25 (below)                                                                                             | `market-items`, `cyclopedia-catalog` | not in the tooltip                          | no                           | `13` = Shields |
| `proficiency`    | `{ cls: sword, axe, club, distance, wand; gate: 0–400 }` (level for it)                                                  | `cyclopedia-catalog`                 | Cyclopedia: `{class} · level {gate} weapon` | no                           | `axe`, `400`   |
| `ammoType`       | `arrow`, `bolt` (on the weapon that fires it, inferred)                                                                  | full item                            | none                                        | no                           | `bolt`         |
| `quiver`         | true or absent; not seen                                                                                                 | (validator)                          | none                                        | no                           |                |
| `count`          | 1–6832 seen                                                                                                              | full item                            | `Amount: {count}` (only above 1)            | differs: in the title        | `Amount: 9`    |
| `cumulative`     | true: a stack of goods                                                                                                   | full item                            | none                                        | no (drives moving)           |                |
| `piles`          | true: a stack of unused rings, amulets                                                                                   | full item                            | none                                        | no (drives moving)           |                |

Market categories: 1 Armors, 2 Amulets, 3 Boots, 4 Containers, 5 Decoration, 6 Food, 7 Helmets &
Hats, 8 Legs, 9 Others, 10 Potions, 11 Rings, 12 Runes, 13 Shields, 14 Tools, 15 Valuables, 16
Ammunition, 17 Axes, 18 Clubs, 19 Distance Weapons, 20 Swords, 21 Wands & Rods, 24 Creature
Products, 25 Quivers.

The depot sorts by its own categories: Potions, Weapon, Shield, Helmet, Armor, Legs, Boots, Amulet,
Ring, Ammo & trinkets, Creature Products.

## Statistics and bonuses

A number that is 0 or absent has no line. "Seen" is the range in the recordings.

| Field (data)                        | Values seen                                 | Game's line                                              | Ours                                               |
| ----------------------------------- | ------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------- |
| `attack`                            | 0–78                                        | `Attack: 7`                                              | differs: `Attack 7`                                |
| `range`                             | 3–7 (squares)                               | `Range: 5`                                               | differs: `Range 5`                                 |
| `elementalDamage` + `elementalType` | 2–49; `fire` `ice` `energy` `earth` `death` | `Death damage: +45`                                      | differs: `+45 death damage`                        |
| `defense`                           | 0–55                                        | `Defense: 32`                                            | differs: `Defense 32`                              |
| `armor`                             | 0–18                                        | `Armor: 9`                                               | differs: `Armor 9`                                 |
| `speedBonus`                        | -6 to +30                                   | `Speed: +20`; **a negative one is not shown**            | differs: `+20 speed`, negatives shown              |
| `skillBonuses.<skill>`              | -10 to +6                                   | `Axe fighting +5`                                        | differs: `+5 axe`                                  |
| `magicLevelBonus`                   | 1–5                                         | `Magic Level +2`                                         | differs: `+2 magic level`                          |
| `regeneration.health`, `.mana`      | ×1.5–2.5, ×4–6: **multipliers**             | `HP regeneration ×2`, `Mana regeneration ×5` (×1 hidden) | differs, **wrong**: `Regenerates 2 health, 5 mana` |
| `protection.<element>`              | -12% to +80%                                | `Fire protection +5%`, `-3%`                             | differs: `Protection fire +5%`                     |
| `criticalChance`, `criticalExtra`   | 10; 10–35                                   | one line: `Crit% 10 · Crit dmg +15%`                     | differs: two lines                                 |
| `perfectShot` `{ damage, range }`   | not seen                                    | `Perfect shot +{damage} at {range} sqm`                  | no                                                 |
| `lifeLeech`                         | 5–18                                        | `Life Leech +5%`                                         | differs: `Life leech 5%`                           |
| `manaLeech`                         | 3                                           | `Mana Leech +3%`                                         | differs: `Mana leech 3%`                           |

- Skills: Fist fighting, Club fighting, Sword fighting, Axe fighting, Distance fighting,
  Shielding, Fishing.
- Protection elements: Physical, Fire, Ice, Energy, Earth, Death, Holy, Life Drain, Mana Drain.
- There are no other "augments": an item's extras are the lines above, its forge tier, its
  imbuements and its weapon proficiency. (The game's Wheel and proficiency perks augment spells and
  belong to the character, not the item.)

## Forge, imbuements, proficiency

| Field (data)      | Type and values                                                                 | Source                     | Game's line                                                                      | Ours                               |
| ----------------- | ------------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------- | ---------------------------------- |
| `classification`  | 1–4 (weapon, shield, helmet, armor, legs, boots)                                | full and catalog item      | `Classification: 4`                                                              | differs: no colon                  |
| `tier`            | 1–10, up to 2 / 3 / 4 / 10 for class 1–4; only tier 1 seen                      | full item, market offers   | `Tier 1`, then its effects                                                       | no line; a badge on the cell       |
| tier effects      | by slot and tier, from the game's code                                          | computed                   | see below                                                                        | no                                 |
| `imbuementSlots`  | 0–3                                                                             | full and catalog item      | one line per slot; in market and hunt windows `Imbuement slots: 2`               | differs: `Imbuement slots: 2` only |
| `imbuable[]`      | `{ category, maxTier 1–3 }`: what it can take; up to 7 categories               | full and catalog item      | not in the tooltip                                                               | no                                 |
| `imbuements[]`    | `{ slot 0–2, id, name, category, tier 1–3, description, remainingMs, totalMs }` | full item                  | `Powerful Void (19 hours)` with a dot in its colour; else `Empty imbuement slot` | no (in the Imbuements window)      |
| `isImbued` (ours) | the field `imbuements` is there                                                 | full item                  | none                                                                             | no                                 |
| proficiency       | level from experience; mastered; a perk unchosen                                | `proficiency-state` + code | weapons: `Proficiency: level 2/5`, `Proficiency: mastered`, `· perk waiting`     | no                                 |

Tier effects, one line each after `Tier {n}` (only with a classification):

- **weapon:** `Onslaught {chance}%` (0.5% at tier 1, 9.05% at 10), `+{2 × tier}% damage`
- **armor:** `Ruse {chance}%` (0.5 to 7.51%), `Physical protection +{2 × tier}%`,
  `Magic protection +{tier}%`
- **legs:** `Transcendence {chance}%` (0.13 to 2.35%), both protection lines as armor
- **helmet:** `Momentum {chance}%` (2 to 24.05%)
- **boots:** `Amplification {chance}%` (2.5 to 57.4%)

Imbuements:

- **Power:** Basic (tier 1), Intricate (2), Powerful (3), part of the name. Full time 20 hours of
  hunting.
- **Lines:** Scorch, Venom, Frost, Electrify, Reap (elemental damage), Vampirism (life leech), Void
  (mana leech), Strike (critical), Lich Shroud, Snake Skin, Dragon Hide, Quara Scale, Cloud Fabric,
  Demon Presence (protection: death, earth, fire, ice, energy, holy), Slash, Chop, Bash, Precision,
  Blockade, Punch, Epiphany (skills: sword, axe, club, distance, shielding, fist, magic),
  Swiftness (speed), Featherweight (capacity).
- **Description** (e.g. `Raises axe fighting by 4.`) is shown by the Imbuements window, not the
  tooltip.
- Each line has its own dot colour in the game (orange Scorch, green Venom, light blue Frost,
  purple Electrify, red Vampirism, blue Void, yellow Strike…).

## Charges, duration, weight

| Field (data)                          | Type and values                              | Game's line                                                                                                 | Ours                                                 |
| ------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `charges`                             | 1–14400                                      | `Charges: 20`                                                                                               | differs: `20 charges`                                |
| `chargesTotal`                        | 5–750: the full amount, on charged jewellery | none (a bar on the slot)                                                                                    | no                                                   |
| `duration` `{ remainingMs, totalMs }` | total 7.5 minutes to 7 days                  | new: `brand new (20m)`; used: `19 minutes left` (hours, minutes or seconds, rounded down); counts down live | differs: `Lasts 19 min`, not live; a bar on the cell |
| `durationMs`                          | catalog items only: how long a new one lasts | **not shown** (inferred: the tooltip drops it)                                                              | yes: `Lasts 20 min`                                  |
| `weight`                              | 1–18800, hundredths of an oz, **one piece**  | `40.00 oz`, **times `count`**                                                                               | differs, **one piece's** for a stack                 |

## Requirements

| Field            | Values                                                                | Source                          | Game's line                                                     | Ours |
| ---------------- | --------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------- | ---- |
| `level`          | up to 600                                                             | `item-requirements` (745 items) | `Required level: 400`; red when not met                         | no   |
| `vocations`      | `knight`, `paladin`, `sorcerer`, `druid`, at most 2 seen; empty: none | `item-requirements`             | `Vocation: knight, paladin`, `Vocation: none`; red when not met | no   |
| ammunition level | 0 and up                                                              | game's code                     | `Required level: 20`                                            | no   |
| potion needs     | vocations and level                                                   | game's code                     | `vocations: knight \| paladin` (or `all`), `level: 50`          | no   |

`Wearing this takes level {level}.` is a warning elsewhere in the game, not a tooltip line. Runes
also need a magic level in the game's tables; the tooltip code read here does not print it.

## Flags and tags

| Data                   | Source                                  | Game shows                                                              | Ours                                  |
| ---------------------- | --------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------- |
| imbuement material     | `imbuement-materials` (ids)             | `Imbuement material` (red, bold)                                        | yes                                   |
| addon material         | game's code                             | `Addon material`                                                        | no (may be called `Creature product`) |
| creature product       | `market-items`, category 24             | `Creature product`, only if neither of the two above                    | yes (not if an imbuement material)    |
| mount material         | game's code                             | `Mount material`, beside any of the above                               | no                                    |
| `bound`                | full item                               | `Bound to your character — cannot be traded, sold or stored.`           | no (menu only)                        |
| `sellLocked`           | full item                               | not in the tooltip: 🔗 on the slot, `Locked from selling`               | no                                    |
| marked for quick sell  | `quick-sell-update`                     | mark on the slot, `Marked for quick sell`                               | no                                    |
| auto-loot off          | `auto-loot-update`                      | loot lists: `Auto-loot disabled (right-click to enable)`                | no (menu, loot presets)               |
| loot destination       | `loot-destinations`: backpack, satchel  | menu: `Loot destination`                                                | menu only                             |
| dispatch route         | `quick-sell-update`: sell, depot, guild | menu: `Dispatch destination`                                            | menu only                             |
| `shopBuys`             | `cyclopedia-catalog`                    | not in the tooltip                                                      | no                                    |
| on the auction         | `market-items` lists it                 | menu: `View on auction`                                                 | no                                    |
| quick-sell by the shop | `shop-offers.quickSellItemIds`          | shop window                                                             | no                                    |
| `usable`, `trains`     | full item; `magic`, `distance`, `sword` | menu `Use` / exercise weapon; no tooltip line                           | no                                    |
| can be opened          | game's code                             | menu: `Open`                                                            | no                                    |
| worn out / discharged  | game's code (5 items)                   | a paragraph on how to recharge or repair, with the price                | no                                    |
| boss access item       | game's code                             | a paragraph: `Use it once and {boss}'s room is open to you for good: …` | no                                    |
| special bag            | game's code (1 item)                    | `May contain one of:` + 18 icons and their names                        | no                                    |

There is **no quest-item or tradeable flag** in any item message: `bound` is the only "cannot be
traded".

## Texts

- **Description (flavour text):** the appearances file's `description`, by item id. Game: italic,
  last, loaded after the rest (the tooltip grows). About one item in six of those seen has one
  (longest seen 173 characters, 199 in the whole file; some have line breaks). Ours: **no** (the
  library reads only names from that file).
- **Imbuement description:** above.
- **Notes** the game adds: `Nothing equipped ({slot})`, `Click to open in the store`,
  `Click to open in the Cyclopedia`.

## Prices and values

| Label (where)                             | Meaning and source                                                                                                             | Ours                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| `Npc Value:` (game tooltip)               | what an NPC pays for one: `item-values.npc` `[itemId, gold]`; `—` when unknown                                                 | yes, `NPC value … gp`        |
| `Auction Value:` (game tooltip)           | `item-values.auction`, the server's figure from the auction (how it is worked out: not known)                                  | yes, `Auction value … gp`    |
| `No price known`                          | ours only                                                                                                                      | yes                          |
| price under the name (shop, Valuables)    | `shop-offers` `buyPrice` / `sellPrice` / `currency` / `extraCosts`; `valuables-offers`: `1,000 gp`, `2 × silver token + 1 × …` | no                           |
| price line (monster loot chips)           | `Up to {max}` or `{count}x`, from the Cyclopedia's `loot`                                                                      | `Up to 5` (hunt loot, green) |
| `Analyzer value` (item menu)              | the player's choice: NPC, auction or own number (`analyzer-values`); no tooltip line                                           | menu only; colours our cells |
| `Value` (ammo/rune rule sheet)            | a rule's condition, **not a price**                                                                                            | n/a                          |
| `Price`, `Piece price`, `Total price`     | auction offers: `market-browse-result`, `market-own-offers` (`piecePrice`, `amount`, `tier`, `who`, `endsAt`, gold or coins)   | no                           |
| `Loot value`, `Supplies value`, `Balance` | hunt totals, not per item                                                                                                      | our Insight                  |
| ammo and potion cost in gold              | shown on the ammo slot (`Free` or a number), from the game's code                                                              | no                           |

Format: the game writes the number alone with a coin icon, localised (`Npc Value: 12,500`); ours
`12,500 gp`. Both rows show together if either is known; the gold coin gets none.

## Rarity and colours

- **Rarity** is of a drop from a monster or hunt, not of the item: `common` (25% and up),
  `uncommon` (5%), `semi-rare` (1%), `rare` (0.1%), `very-rare` (below). Source: `hunt-catalog`,
  `cyclopedia-catalog` loot, `daily-boss-*`. Labels: Common, Uncommon, Semi-Rare, Rare, Very Rare.
  The same item differs between hunts. The game's **item tooltip never shows it**; ours does
  (coloured text: grey, green, blue, purple, gold, `--color-rarity-*` in `app.css`).
- **Max per drop:** `loot[].max`.
- **Value colour:** ours only (Settings → Loot, the player's ranges over the Analyzer value): the
  cell's border and glow, nothing in the tooltip.
- **The game's tooltip colours** (dark panel): name blue, statistics near-white monospace, bonuses
  green, materials red bold, forge gold, unmet requirement red, description and notes muted blue
  grey, prices amber.

## Derived: better or worse than what is worn

The game puts `↑` (green) or `↓` (red) beside the name, faded when the requirements aren't met
(ours: **no**). A shield against a two-handed weapon, or two equal items, get none. An empty slot
is always `↑`. Inferred from the code, in the order compared:

- **weapon:** (attack + element damage, weighted by the character's skill), defense, sum of skill
  bonuses; wands and rods get no arrow.
- **shield:** defense, armor, skill sum.
- **the rest:** armor, speed, skill sum.

## The game's tooltip: order

One card, 240 px wide, at least 108 px high, text about 11.5 px (compact variant in the loot
overflow list: 190 px, smaller). Follows the mouse; a 450 ms press on touch. The same card sits
inside the item's right-click menu.

1. Tag `EQUIPPED` (top right, comparison card only).
2. Icon 32 px, name, `↑`/`↓`.
3. Price or note line from the window (shop price, `Up to 5`).
4. Statistics list, one line each, in this order: Attack, Range, element damage, Defense, Armor,
   Speed, One/Two-handed, skills, HP and Mana regeneration, Magic Level, protections, Crit, Perfect
   shot, Life Leech, Mana Leech, duration, Proficiency, Classification, Tier and its effects,
   imbuement slots, Imbuement material, Addon material or Creature product, Mount material,
   Charges, Amount, Bound, Required level, Vocation, ammunition's Required level, rune's effect,
   potion's effect, vocations and level.
5. `May contain one of:` block.
6. Notes: `Nothing equipped (ring)`, recharge or repair, boss access.
7. Description (italic).
8. Bottom edge: `Npc Value` and `Auction Value` on the left, weight on the right.

**Comparison:** for an item that can be worn while another is in its slot, a second card
(`EQUIPPED`) stands beside it: up to two cards, side by side, mirrored near the window's right edge.

**Potions and runes** add a line such as `Heals 425–575 health`,
`Heals {health} health and restores {mana} mana`, `Restores {percent}% of your maximum mana`,
`Deals 120–180 damage` or `… to each enemy hit`. Rune numbers follow the character's level and
magic level.

## By context

- **Inventory, satchel, equipment:** the full item (tier, imbuements, time and charges left, bound).
  Comparison card for what isn't worn. Ours: `ItemCell`; badges for tier, count, time left.
- **Depot and account chest:** the same data (`depot-update`, `account-chest-update`); the same
  tooltip. Chest adds nothing to the item.
- **Container:** no message gives the contents of a bag inside a bag; the backpack and satchel are
  flat lists. Only the special bag above lists contents.
- **Loot (hunt window, loot lists, rewards):** catalog item, no uid; the market and hunt windows
  write `Imbuement slots: N` instead of slot lines. Ours (`LootIcon`): adds rarity and `Up to N`,
  material; data from the Cyclopedia, so no tier, imbuements or time left.
- **Market:** catalog item; offers carry their own price, amount, seller and tier outside the
  tooltip. Ours: no market.
- **Shop and Valuables:** catalog item with the buy or sell price on line 3.
- **Chat (rare boss drop link):** `rareBossDrop.stats`, or name and count only when it has none.
- **Drop history (ours only):** `DropItemIcon`: name, saved rarity, NPC price from the saved
  catalog, today's auction price, material; statistics only once the Cyclopedia was asked for,
  else name and prices alone. The table beside it has category, quantity, price each, total, who.
- **Without a tooltip in ours:** the dragged item, the item's menu (name only), the amount window,
  loot presets and Prey.

## The smallest and the biggest

**Smallest:** the gold coin: icon, `gold coin`, weight; with a stack, `Amount: 100`. In ours also
`No price known` if neither price is there. A plain creature product adds one red line and two
prices.

**Biggest single cards, real items:**

- **Soul weapon at a high tier** (`soulbiter`, the most lines of any seen): name, Attack 7, Death
  damage +45, Defense 32, One-handed, Axe fighting +5, Life Leech +5%, Mana Leech +3%,
  Proficiency, Classification 4, Tier 10, Onslaught 9.05%, +20% damage, 2 imbuement slots,
  Required level 400, Vocation knight, 2 prices, weight 40.00 oz.
- **The special bag** (`bag you desire`, the tallest): an 85-character description, 18 icons in
  rows of 6 and their names (237 characters).
- **Seven protections:** `elven amulet` / `might ring`: 7 protection lines, Charges, prices.
- **Longest description seen:** `cobra amulet`, 173 characters. **Longest names:**
  `Countess Sorrow's frozen tear` (29), `spellbook of dark mysteries` (27).
- **Most imbuement choices** (not in the tooltip today): `ectoplasmic shield`, 7 categories.
- **Heaviest:** `falcon plate`, 188.00 oz; a large stack multiplies it.

Worst case for layout: two cards side by side, each with 3 imbuement slots, a tier, requirements,
prices and a description.
