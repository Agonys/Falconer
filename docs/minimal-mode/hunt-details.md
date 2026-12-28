# A hunt's details

`huntPages.open(characterId, slotId, huntId)` opens them (from a tile, or from Analysis) and `screens/hunt/detail/HuntDetail.svelte` draws them, from the top: a
breadcrumb back to the view it was opened from; the name and description with the records as cards beside them
(`HuntRecordCards`); the difficulties (`DifficultyTabs`: choosing one shows its loot and dims the
monsters it lacks); every monster, under its count and a legend of the resistance colours; and the
hunt's loot preset ([below](#loot-preset)).

A monster is one compact card: its picture, core stats (HP, experience, melee, speed) and
resistances side by side, then its loot table in two columns of rarities (an odd last one takes
the whole width). The picture and the name open the monster's details on the Bestiary screen
(`screens/bestiary/showMonsterEntry.ts`, through `monsterEntryOpener.ts`); a monster with no bestiary entry (no `bestiaryId`, or
one the Cyclopedia lacks) has neither as a button. At most five cards sit in a row, each one column
wide. Resistances are text:
green "+75%" takes 25% of that damage, red "-5%" takes 105%, grey "0%" the normal amount; a button
sorts every card's list (most vulnerable first, as it starts; the game's order; most resisted
first).

A monster's loot is a row of icons per rarity (`LootBands`); hovering or focusing one shows a
tooltip (`LootIcon`) kept inside its pane. A monster's item listed twice is drawn twice, as the
game does. "All hunts" goes back to the list, with its search and scroll, or to Analysis.

All of it is in `hunt-catalog` except the monsters' statistics and drops and the items' stats, which are
in `cyclopedia-catalog` (a monster's `bestiaryId` is its `id` there). Its `elements` are percent
resisted: negative ones are vulnerabilities. The game's page asks for the Cyclopedia
by itself at each entry; our socket doesn't. So the app keeps the one any socket was told (a game
page's too, `main/game/CyclopediaCatalog`), and only when it has none does the click that opens a
hunt send one `cyclopedia-request`. Until the answer, the statistics are dashes, with a line
saying why. The tooltip's prices are `item-values`, sent by the server by itself. A potion's
healing, vocations and level are written in the game's code, not sent: the tooltip lacks them
([item-tooltip.md](../item-tooltip.md)).

## Starting a hunt

Beside the difficulties, one button (`HuntActionButton`): **Start hunt** in the city, **Leave hunt**
in the details of the hunt the character is in, **Change
hunt** for any other while inside one. One click, one message (`createHuntActionMessage`), by the rules of the
game's own button (`shared/huntEntry/readHuntAction`); when it can't be clicked it is off and says
why (a party member, a closed hunt, one already starting, already leaving).

- **Alone** (a party of one too): `start-hunt { huntId, tier }`, answered by `hunt-pending`: the
  character walks to the mystic flame. Then `hunt-pending` null and `instance-enter`.
- **Party leader:** the same with `withTeam: true`. There is no start without the party: the game
  has none. `hunt-team-invited` comes whole at every change; once all accepted, everyone walks,
  and the hunt begins when the last one is at the flame (`hunt-team-invite-cancelled` then only
  means the asking is over). One member who declines cancels it for all.
- **From a hunt to another:** `change-hunt`, for the party too, which is asked first
  (`changing`); then a 5 s `hunt-leave-pending` and the new hunt, without the city.
- **Leaving:** `leave-hunt`, without asking, for anyone, as in the game; a 5 s `hunt-leave-pending`,
  then the city. It is also the only way to another difficulty of the same hunt: the game has no
  change to it. In a party the others follow by their own rule "A party member leaves"
  (`hunt-exit-rules`), which was on in every recording.
- **After a boss (sent by itself, the player asked for it):** `daily-boss-fight { fight: null }`,
  then about 2 s later `daily-boss-victory`. Without `continuesTo` (every recorded one) the server
  holds the room for `closesInMs` (3 min): the game's page shows a victory window whose "Continue" sends
  `leave-hunt`, and each character leaves for itself, to the city at once, with no
  `hunt-leave-pending`. Minimal mode has no such window, so `core/connection/BossLeaving` sends it
  as the victory comes, once per fight. Left alone, the server moves the character to the city when
  `closesInMs` is over (seen live). With `continuesTo` the server moves the character, and
  nothing is sent; nor on a death or a fight that runs out, which have no victory. No recording
  has a victory after a login: a character that was already in a beaten boss's room waits there for the server.
- **Cancel:** `cancel-hunt`, for the walk, the asking and a proposed change. The game has no
  cancel for the 5 s.

The screen stays where it was when the hunt begins. What isn't there yet: the game's warnings
before a start, for blessings that are missing (its page's own, with its `huntConfirm` setting)
and for the "Gold runs out" rule (`hunt-start-warning`: nothing starts, and we show nothing); and
joining a leader who is in the hunt already (`hunt-leader-entered`).

## Notices

What waits for an answer or is under way is a card at the top right of the character's pane, over
whatever screen is open (`shell/notices/`), until it is over: a **party invitation** (Join,
Join and accept all, Decline: `party-respond`; from another world, Join and Decline: `transfer-respond`,
[Moving to another world](connection.md#moving-to-another-world)), the **party's hunt** (who accepted, who is at the flame;
Accept and Decline for a member asked, `hunt-team-respond`; Cancel for the leader), a proposal to
share or stop sharing hunt costs (`party-costs-offered`, `party-costs-respond`), a vote to remove
a member (`party-kick-vote`, `party-kick-respond`), both with the seconds left, the walk, the
countdown, and why a hunt didn't start (`core/hunt/huntRefusals`), in the server's words, until
dismissed.

Every card shows beside the character's name when it was raised (HH:MM, local, 24 h). The time is
taken where the notice is, not in the card, so it survives a screen switch or a window reload: the
hunt cards' in `main/game/hunt/stampHuntNotices` (the same one said again keeps its time), the boss
ones' in `core/bosses`. The system notifications end their body with it
([hunt-return-notifications.md](../hunt-return-notifications.md)).

"Join and accept all" is the game's "Accept all": every later proposal of the leader's is accepted unasked.

A minimal character off screen has its cards in the minimal pane nearest to the window's top
right, and on Insight pages all are shown; there a member shows only what it is asked. With only
regular panes on screen they can't be seen: a game page covers the window.

The refusals' texts are from the game's code; in the recordings only the leader's cancel was seen.
`party-costs-offered` and `party-costs-respond` are from the game's code too: no recording has
them.

## Loot preset

Under the monsters, one row per item of the chosen difficulty, common first
(`hunt/loot/LootPreset.svelte`, also used by Insight's [Loot presets](../insight.md#loot-presets); rows
from `shared/dispatchLoot/buildLootPresetRows`), as the game's
"Possible loot", read from its code:

- **Take** (the checkbox): picked up while hunting. The server keeps the items that aren't
  (`auto-loot-update`); a click sends `set-auto-loot` with that **whole** list, so nothing is sent
  and the boxes are off until it came. The server answers nothing: we keep what was sent.
- **Sell, Depot, Guild** (`components/DestinationButtons`, as "Dispatch loot"): one
  `quick-sell-configure` a click; the pressed one, clicked again, is "Don't dispatch". Sell is off
  when `item-values` has no NPC price, Guild when the item isn't in `quick-sell-update`'s
  `guildItemIds`. Not being in a guild doesn't turn it off, as in the game.
- Coins are always picked up and never dispatched.
- **Export / Import**, at the other end of that row: the game's loot code (`shared/lootCode/`),
  so codes go both ways. Export copies the listed items but coins to the clipboard. Import takes a
  pasted code, shows what changes and sends one `import-loot-config` with the listed items that
  are in it.
- A row says "Imbuement material" or "Creature product" under its rarity, and so does its
  tooltip, as an item carried does (`shared/views/findMaterial`, the sheet's two id lists). The
  game's rows don't mark it.
- Above the list, one message a click, for the listed items but coins:
  - **Take all / Take none:** `set-auto-loot`; ids of items not listed stay as they are.
  - **Sell / Depot / Guild all:** `import-loot-config { entries, scope }`, the game's loot-code
    import, with the items that can go there and don't yet, each keeping its pick-up. It changes
    the items in it alone (the game's dialog says so, and no other item changed in the recorded
    imports); the server answers with the new lists.
- A row is one item id. The game's page draws two ids with the same name (music sheets, death
  rings) as one row and marks them all at once; we don't, as that is one message per id.
