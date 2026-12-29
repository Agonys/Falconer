# The Adventures screen

The rail's **Adventures** (view id `hunt`), after the game's Adventures window. Its header
(`AdventureHeader`) stays above what scrolls, with the page tabs in the middle of the pane: **Hunts**
([hunt](hunt.md)) and **Bosses**; a narrow pane puts them under the title, and tabs that
don't fit wrap. The chosen page's sub-tabs (`AdventureSubTabs`) are at the top left of the page's
own first row: **List**, **Analysis** and **Route** beside Hunts' search field, **Daily** beside the Bosses'
Bosstiary button. A hunt's or a boss's details have none. A page is one entry of
`adventurePageList`, a sub-tab one of `adventureSubTabs`.

A page tab comes back to what the page showed. Each character keeps its page while the app runs
(`stores/adventurePages`); opening a hunt from elsewhere lands on Hunts. The game's Quests, Arena,
Tower and Training aren't here.

## Bosses

`screens/adventures/BossesView.svelte`, the game's daily bosses: today's boosted boss on top (until
its time ends), then every boss in the game's order with its picture, name, state and open rooms.
The state is Available, "Available again in 13h07" (fought: `locked: "cooldown"`) or Locked (any
other `locked`). Rooms are counted as the game does: those running several bosses in a row are
left out. **Bosstiary** opens the [Bestiary](bestiary.md)'s Bosstiary (one
`bosstiary-request`). A click on a boss, or the boosted one's "See boss", opens its details
([below](#a-boss-and-its-rooms)). Not here yet: Invasions,
Rewards, itineraries.

- **One `daily-boss-open { bossId: "all" }` for one click:** the Bosses sub-tab, the rail's
  Adventures when that brings up Bosses, or "Load the bosses" (shown when nothing was asked on this
  connection). The answer is `daily-boss-status` and one `daily-boss-rooms` per boss with rooms;
  the latter keep coming as rooms change.
- **`bossId: null` is never sent:** the game sends it on closing its window, and the recordings
  show the room messages stopping after it. Without it they keep coming, so the counts stay
  current when the player comes back to the tab.
- The messages name no boss: `core/bosses/dailyBossName` spells the name from the id, with the few
  it can't spell listed.

### A boss and its rooms

`BossDetail`: picture, name and state; minimum level and the character's, stamina (10 min for every
boss), daily entry, required kills (each species done or not; Oberon and Scarlett Etzel count one
total, which no message says, so `handlers/dailyBosses.ts` lists them), bosses to defeat first,
key, access, loot (our item tooltip), and the open rooms, updated live (host, vocations, seats,
Join). "Private — by invite only" and "Open a room" stay at the bottom. Opening it sends nothing:
the list's `daily-boss-open` already brings every boss's rooms (the game asks again per boss).

- **One click, one message:** `daily-boss-create { bossId, isPublic }`, `daily-boss-join { roomId,
  bossId }`, `daily-boss-leave`. A room with a password shows a field first, and its Join sends
  `password` too (from the game's code: no recording has one).
- **Blocked as the game does** (`describeRoomBlock`): Open and Join are off out of town, while the
  boss is locked or on cooldown, and with under 10 min of stamina, with the reason at the bottom. A
  full room keeps its Join, as in the game: the server refuses it.
- **Refusals** (`daily-boss-refused`, the game's words in `describeRoomRefusal`) show under the
  rooms until the next Open or Join. Removal by the host is `daily-boss-room { room: null }`, then
  `kicked`.
- **In a room** (`daily-boss-room`), Bosses shows the room ([below](#the-boss-room)); leaving
  comes back to that boss.

### The boss room

`BossRoom`, from `daily-boss-room` and `daily-boss-chat`. The header has the boss, whose room
and the seats, and beside them (under them in a narrow pane) the ready state: the count, a chip
per member (a check and a solid border when ready, an hourglass and a dashed one when not) and
the empty seats, with Start (filled only when it can be clicked) or Ready and its hint. Under it,
one column has the run and fight bars (disabled: not ours to change yet), Bosstiary stars,
members (vocation, level, lit stars, Ready / Preparing), empty seats and "Invite by name"; the
other public or private with the password, and the room's chat (`components/ChatBox`, the guild
chat's list and field; the last 30 lines, gone with the room). A refusal stays at the bottom. A
main click is one message, built in `core/bosses/createBossRoomMessage`, which sends nothing the
game's window wouldn't offer:

- **Host only:** privacy (`daily-boss-privacy { isPublic }`; in a private room "Save" adds
  `password`, at most 16 characters, empty to remove it), `daily-boss-invite { name }`,
  `daily-boss-kick { characterId }` (no question first, as in the game) and
  `daily-boss-start`. Start reads "Waiting (r/n)" until everyone is ready, and then asks "Start
  the fight?" before it sends ("Start anyway" when a member's `lock` or entry curse says the Start
  would be refused or weakened). Alone, the host can start.
- **Member:** `daily-boss-ready { ready }`.
- **Everyone:** `daily-boss-stars { stars }` (up to the ones unlocked, `daily-boss-status`'s
  `stars`; without that status the dropdown is off), `daily-boss-say { text }` and
  `daily-boss-leave`.
- A run that starts sends `departing: true` (controls off, "The room is leaving") and then no room.
- **Seats:** a daily boss's messages name none: `core/bosses/dailyBossSeats` lists the game's
  exceptions to 4, and `dailyBossRoomSeats` takes a room's `seats` when it says one, else the
  fewest among the bosses it runs in a row.
- **A member who accepts proposals automatically** ("Join and accept all" on a party invitation) is put in
  the leader's room, ready, by the server: nothing is sent, and `daily-boss-room` shows it.

### Invitation and "Everyone is ready"

Two notices (`shell/notices/BossNotices`, with the hunt and party ones, so on every screen, and
for off-screen minimal characters too). Each click is one `game-views:boss-notice-answer`, at most
one message (`core/bosses/answerBossNotice`); nothing is sent by itself.

- **Boss room invitation** (`daily-boss-invited`): Join sends `daily-boss-join`, Decline only
  drops it (as the game does). It goes once the character is in that room, and after its
  `expiresInMs` (60 s; unlike the game, which keeps it, though the server then refuses the Join).
  A refused Join shows only in Adventures' Bosses.
- **Everyone is ready** (`core/bosses/followStartCall`, the game's rule): the host's, once **every
  seat** is taken and ready in a room seen incomplete before. Start the fight sends
  `daily-boss-start`, Cancel nothing; answered, it comes back only after the room was incomplete
  again. It lists the same warnings as the room's Start. If the room stops being complete first,
  it says who left or is no longer ready. The room's own Start stays as it was.
- The game also plays an alert sound for "Everyone is ready"; we don't.
