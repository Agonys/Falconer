# Hunt return notifications (prototype)

A system notification when a character heads back to the city from a hunt. The daily reward's
([minimal-mode/daily-reward.md](minimal-mode/daily-reward.md#the-daily-reward)) is shown the same way
(`main/notifications/showAppNotification.ts`), with its own switch and sound. Every system
notification ends its body with the time it was raised (HH:MM, local, 24 h; `shared/time/clockTime`).

- **Where it comes from:** main already reads each game view's own socket (`followCharacter`,
  `PageTap`). When a character heads back, the server sends a `system-message` with the line,
  its English `template` and `params` (`{name}`): "Out of capacity — heading back to the city.",
  "{name} died — heading back to the city.", "{name} is leaving the hunt — …", "{name} left the
  world — …", "Gold is nearly out — …", "Out of stamina — …", "The hunt route stops here, …",
  "You were removed from the party — …" (`core/messages/huntReturns.ts`). A line that names nobody
  is read by its text when it comes without a template. It comes when the return starts (the
  `hunt-leave-pending` countdown, 5 s). Nothing is sent to the game, nothing runs in the page.
- **Who gets which line** (recorded 2026-12-15 to 12-17, parties of four of your own): each line
  goes to one member, not to everyone. "Sekional died" went to Griceus, not to Sekional. "Out of
  capacity" goes to one member, the others get "{name} is leaving the hunt" with the names shuffled
  between them, so they say nothing about who. The one who clicks "Leave hunt" gets no line at
  all, only the countdown: main sees the page send `leave-hunt`, and the countdown that answers it
  within 3 s is a return of its own, `youLeft` (`main/game/CharacterReporter.ts`). A party member
  who isn't yours leaving that way is seen only as the others' leaving lines.
- **Not the hunt report:** `hunt-report` didn't come on a return without premium (tried
  2026-12-13: a party of four left, four `hunt-leave-pending`, no report).
- **One notification per return** (`main/notifications/HuntReturnNotices.ts`): the first line
  starts a 3 s wait; lines are kept in a `Map` by reason and who it's about, so the same death
  heard in four views is one entry. A line without a name is about the character who got it.
  Every "leaving the hunt" line is dropped when another line says why, even one turned off; the
  reasons left decide, each by its own switch. Then one notification, titled "Returning to city",
  its body the reason and who caused it ("Agonys is out of capacity", "Griceus left the hunt";
  leaving lines alone: "The party left the hunt", naming nobody; the route's end once: "The hunt
  route ended") and the time the return started on the last line, since the system can say "just
  now" long after. No hunt name. A click brings the window forward. The same reason about the
  same character within 15 s (`REPEAT_MS`) is dropped: auto-loot tries once more as the character
  arrives in the city, and the server says "Out of capacity" again with a new countdown (recorded
  2026-12-18, 5.1 s after the first).
- **Debugging:** `game view N: message hunt-leave-pending` (and `hunt-report`, `player-died`)
  logs what arrives; `heading back` when a return line is read; `hunt return notice: N gathered,
  M shown` with the causes when the queue empties. At `debug` (only from source): a frame that
  decodes to no message, and that the system showed the notification. Settings → Dev mode → Test
  notification shows a sample "Test is out of capacity" with its sound, past the gathering;
  nothing while "Out of capacity" is off.
- **Settings → Notifications** (`shared/settings/notificationSettings.ts`, in settings.json's
  `notifications`): one event per reason (`NOTIFICATION_EVENTS`, each with its `reason`): Out
  of capacity, Death, Gold nearly out, Out of stamina, Left the world, Removed from the party, Hunt
  route ended, You left the hunt (`youLeft`) and Party left the hunt (`left`, id
  `partyMemberLeft`), and the daily reward (`dailyReward`). On by default: capacity, death, party left;
  the rest start off (the daily reward only for new installs: an older one keeps it on, see
  [minimal-mode/daily-reward.md](minimal-mode/daily-reward.md#the-daily-reward)). Each event has a switch, its own volume, a preview
  and its sound; a master volume multiplies them all (`soundVolume`: master × own, linear).
- **Sounds:** the app's (`information-block.ogg`, "Information_Block" from akx/Notifications,
  CC0 or CC BY 3.0, credited in `renderer/src/assets/sounds/CREDITS.md`) or the player's own: the
  upload button opens the system's file dialog, and main copies the file (ogg, mp3, wav, flac,
  opus; up to 5 MB) into the data folder's `sounds/` under a name it gives
  (`died-1765601234567.ogg`), so settings.json only names files the app made
  (`main/notifications/CustomSounds.ts`). Copies no event uses are removed on every settings
  change. The notification itself is silent; main tells the window (`shell:play-sound`, a custom
  sound's bytes with it), which plays it (`renderer/utils/playSound.ts`, a blob URL: the pages'
  CSP allows `media-src blob:`). Settings plays the preview itself, reading a custom sound through
  `overlay:read-sound`.

## In-app notifications

The app's own cards for what happens to a character (level up, skill up), apart from the system
notifications above: no sound, nothing outside the window, nothing sent to the game. No game event
raises one yet.

- **Raising one:** `InAppNotices.raise(slotId, characterName, kind, text)`
  (`main/notifications/InAppNotices.ts`, built in `createPageLayers`). `text` is one line
  ("Advanced to level 413."). A new kind is one entry in `IN_APP_NOTIFICATION_KINDS`
  (`shared/notifications/inAppNotifications.ts`): its switch and title come with it.
- **The card:** title, character name and time, the line. Top right of the character's pane (off
  screen: the pane nearest the window's top right), newest on top, at most 3, gone after 6 s or on
  a click. The time starts once Settings, which covers the panes, is closed.
- **Who draws it** (`renderer/stores/inAppNotices.svelte.ts`): a minimal pane, in its
  `NoticeStack`, below the cards waiting for an answer so their buttons don't move; an Insight page
  in its own stack. A regular pane's game page is a native view over the window, so the page draws
  the cards ([features/inAppNotices](../src/features/inAppNotices/README.md)).
- **Settings → Notifications → In the app:** a switch per kind (`notifications.inApp`), on by
  default. **Settings → Dev mode → Sample in-app notification:** a "Level up" for "Test" in the
  focused pane, following that switch.
