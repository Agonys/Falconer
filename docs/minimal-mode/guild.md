# The Guild screen

The Guild screen (minimal mode only, `screens/guild/`): the game's header (name, tier, bonus and
bank gold) with the gold deposit, over four tabs of ours, not the game's seven: Overview,
Expeditions & offerings, Guild chat and Manage. The core is `src/core/guild/`; main pushes one view
per slot as the `guild` view (`main/game/guild/GuildFeed`, `stores/ownViews`).

- **What comes by itself:** `guild-info` (after `welcome`, and again after a change),
  `guild-expeditions`, `guild-member-status`, and `guildBonusPercent` in `player-stats`. Opening
  the screen asks nothing. The first click on Guild chat sends `guild-chat-history`, the first on
  Manage `guild-log` (officers only), and the history's Refresh sends it again.
- **Overview:** members, points, expeditions done, the next member slot, and the members with
  Invite. A right click or the row's button opens a member's menu (`describeMemberMenu.ts`).
  The columns share the width evenly beside the name; a narrow pane drops the last ones.
- **Expeditions & offerings:** one view. The expeditions are the Character screen's, in one card;
  then the altars with their items, perk and rerolls, and the guild products carried, to deposit,
  with the bank's. From 1280 px of content the three stand side by side; from 820 px the
  expeditions lie in a row over the other two; under that, one column. Items use the app's item
  tooltip.
- **Manage:** applications and their rules, rank names, history, and leaving, disbanding or
  claiming the lead. A plain member sees only the last ones.
- **Asked first:** everything that spends gold or items, a kick, handing the guild over, leaving
  and disbanding (the guild's name is typed). The game asks nothing before a kick; we do. A free
  reroll is sent at once, as in the game. A question ignores a confirm in its first 500 ms, so a
  double click never answers it.
- **Ranks:** the game has three, 0 member, 1 vice-leader, 2 leader; the guild only names them.
  `core/guild/guildPermissions.ts` alone says who does what, for the buttons and again before
  sending (`createGuildMessage`, which also checks prices and items against the latest message; if
  they changed, nothing is sent and the screen says so).
  - Anyone: deposits, chat, party invite, leave (a leader disbands instead).
  - Vice-leader and up: invite, applications, history, donated gold, kick a lower rank.
  - Leader: promote, demote, hand over, rank names, the application rules, and whatever the guild
    bank pays (slot, altar, perk, rerolls).
  - Claiming the lead: whom the game names while the leader is away.
- **Read from the game's code, not from a recording:** the messages of invite, kick, ranks,
  applications, slot, altar, perk, claim, leave, disband and saying a line; the look of a lit altar
  and of an application; most history lines and refusals; all a vice-leader sees. Their first use
  in the game is their first test. Recorded: both deposits, an item's reroll, chat, history.
- **In no message, so fixed here as the game has them:** the next slot's price and the tiers
  (`guildGrowth.ts`), the altar's rules and a perk's 72 hours (`altarRules.ts`), the perks' texts
  (`describePerk.ts`), and a member's contribution (expedition points + donated gold / 1000 + bank
  points). If the game changes one, ours is wrong until changed here.
- **Not here:** private messages to a member, the guild list, and invitations, applying or founding
  for a character without a guild; the screen points to the game's own page.
