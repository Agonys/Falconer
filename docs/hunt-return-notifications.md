# Hunt return notifications (prototype)

A system notification when a character heads back to the city from a hunt.

- **Where it comes from:** main already reads each game view's own socket (`followCharacter`,
  `PageTap`). When a character heads back, the server sends a `system-message` with the line,
  its English `template` and `params` (`{name}`): "Out of capacity — heading back to the city.",
  "{name} died — heading back to the city.", "{name} is leaving the hunt — …", "{name} left the
  world — …", "Gold is nearly out — …", "Out of stamina — …", "The hunt route stops here, …",
  "You were removed from the party — …" (`core/messages/huntReturns.ts`). A line that names nobody
  is read by its text when it comes without a template. It comes when the return starts (the
  `hunt-leave-pending` countdown, 5 s), for everyone. Nothing is sent to the game, nothing runs in
  the page.
- **Not the hunt report:** `hunt-report` didn't come on a return without premium (tried
  2026-12-13: a party of four left, four `hunt-leave-pending`, no report).
- **One notification for a party of your own characters**
  (`main/notifications/HuntReturnNotices.ts`): the first line starts a 3 s wait; lines are kept in
  a `Map` by reason and who it's about, so the same death heard in four views is one entry. A line
  without a name is about the character who got it ("Agonys: Out of capacity — …"). Someone
  "leaving the hunt" is dropped when another line says why. Then one notification, the lines with
  the hunt's name; a click brings the window forward. "The hunt route stops here" says nothing.
- **Debugging:** `game view N: message hunt-leave-pending` (and `hunt-report`, `player-died`)
  logs what arrives; `heading back` when a return line is read; `hunt return notice: N gathered,
  M shown` when the queue empties. At `debug` (only from source): why a line was skipped, a frame
  that decodes to no message, and that the system showed the notification.
  Settings → Dev mode → Test notification shows a sample "Out of capacity" with its sound, past
  the gathering; nothing while "Out of capacity" is off.
- **Settings → Notifications** (`shared/settings/notificationSettings.ts`, in settings.json's
  `notifications`): for now three events, the ones that aren't the player's doing: Out of
  capacity (`capacity`), Party member left the hunt (`left`), Death (`died`). Other returns
  (gold, stamina, the route…) notify nothing. Each event has a switch, its own volume, a preview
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
