# Skill configurator in minimal mode (FAL-60)

Built: read, edit, add, replace, move and remove what is on the bar. It edits the bar the game
keeps and acts on; Falconer casts and decides nothing, and one click sends at most one game
message.

## What the player sees

A click on a slot of the Map's **skill dock** ([minimal-mode.md](minimal-mode.md#the-map-screen)) or
**Set up skills…** in the Map's **Visibility** chooser opens a window over the pane, naming the
character and the active set. From the dock it opens on the slot clicked, else on the first that
holds an action. On the dock, Shift + click switches an action on or off without the window
([minimal-mode.md](minimal-mode.md#the-map-screen)).

On the right, the [configured actions](#configured-actions) have their own sidebar.

The window is up to 66rem wide and 65% of the pane's height (at least 600 px, or the whole pane less its margin when that is smaller), decided by the player.

One view (the player's sketch, 2026-12-25): the list in a column on the left, the selected
action on the right, and all the slots in a bar along the bottom, always shown. In a narrow pane
the list and the editor stack and scroll above the bar.

- The 20 slots, numbered, two rows of 10. A click selects one, empty ones too. Off rules are
  dimmed (the Map's dock also stripes them); slots in the game's `blocked` list (held back by an
  earlier one sharing their cooldown) have a red border and a red warning triangle in the bottom
  right corner, over the cooldown shade too, and their hover text says which slot goes first.
- The list, like the game's "Configure action": Spells, Runes, Items and a search; the
  vocation's own actions (the game hides the others'), by level, with what can't be used yet
  greyed under "Still locked" and not pickable. Picking one puts a draft in the editor with the
  game's suggested condition. **Save** sends it.
- The editor, like the game's dialog: icon, name (the **Enabled** switch at the top right), mana · cooldown (and what a potion restores),
  "Requires: …", the description, "Ignore monsters" (None / + Add; only attack and area spells
  and attack and area runes), then "Fires when", one row per condition (who, what, comparison,
  value, %), "+ Add condition" up to 8, **Save**, **Remove from the bar**. Options
  the action doesn't allow are shown disabled. No bars, dots or other visualisation (decided
  2026-12-25).
- Above the list, the game's action sets: the worn one in a picker (picking another switches),
  **Save as new…**, **Delete…** (the worn set, never the first) and **Clear bar…**. Delete and
  Clear ask first. Off while the bar is managed or an order isn't saved.
- Dragging one slot onto another swaps them, in the window only, until **Save order to "set"** or
  **Undo**. Meanwhile the list and the editor are off.
- A managed bar (`managed: true`) is read only.

The same action saved again keeps every field the window doesn't show (the heal target). Another action in the slot starts a new rule.

## Configured actions

Single actions kept to assemble bars faster (FAL-108); whole bars are the game's sets.

- A configured action is the action, its conditions, ignored creatures and Enabled. It is a copy:
  no slot changes when it is removed, and editing a slot doesn't change it.
- **Add to Configured** in the editor keeps what the editor shows, saved to the slot or not, and sends
  nothing. The same action with the same rule is kept once (the button reads **In Configured**);
  other rules make other entries. It works on a managed bar too.
- They are listed in a sidebar of the window, right of the editor, with its own search, always
  shown (decided by the player: not a tab of the list). Narrower than 44rem it sits under the
  list in the left column; narrower than 30rem it is stacked after the editor. The slot bar
  stays below all of them.
- It tells variants apart by the rule in words, the ignored creatures (their ids
  until the Cyclopedia is read) and "Off". **×** removes one at once, without asking.
- A click puts it on the selected slot, a drag on the slot it is dropped on: **saved at once**
  (decided by the player), as one `set-action-slot` into the worn set, over an occupied slot
  too, with no confirm. A slot that holds the action already keeps its heal target; else a
  friend heal or healing rune gets the game's, as from the list.
- Ignored creatures are replaced by the configured ones (none clears them) for the actions that have
  the setting.
- As in the list, other vocations' actions are hidden and locked ones greyed, last. One
  the game's list doesn't have is greyed too, so it stays removable. Off while the bar is
  managed or an order isn't saved (removing still works).
- App-wide, in `saved-actions.json` in the data folder (with its `.bak`); at most 500.

## The list

`core/actionBar/readActionCatalog.ts` reads from the game's scripts, by shape, at runtime (kept
in memory for the run): the id lists, names, level, magic level and vocation requirements, the
item ids of runes and potions, what potions restore, and from other chunks the spells' mana and
cooldown and the descriptions (`readActionTexts.ts`, in English only). No list or text is copied
into the repo. Without the list nothing can be added or moved, and only the checks
everyone has are offered. A failed read is tried again when the window is next opened.

The suggested conditions are our own code (`map/skills/createRule.ts`): healing spells HP ≤ 75%,
Magic Shield HP ≤ 25%, potions HP ≤ 75% or mana ≤ 50%, area spells and runes 2+ enemies, avatars
and the like 1+ nearby (Blood Rage and Sharpshooter also HP ≥ 80%, Protector HP ≤ 40%), friend
heals 65%, Mass Healing 60%, healing rune 60%, others none.

## Saving the order

One `import-action-bar {name, slots, stance, replace: true}`, as the game's builder sends for
"Save & wear", with two differences: empty slots stay where they are, and nothing else changes.

- It **overwrites the set of that name**, so it only ever names the set worn
  (`action-bar-presets`), and only while the bar holds what it held when the dragging began.
- `stance` is the combat settings in use (`battle-settings-update`).
- Not sent while any rule is of an action the character can't use now, or one the list doesn't
  have: the game says an import skips those.
- **Unverified:** whether the server keeps gaps. The game's client never sends one (its builder
  and its set codes pack the rules to the front). If the server packs them, the worn set loses
  its gaps: test on a set made for it first (below), and if it does, reordering has to drop gaps
  openly or go away.

First test, with the most recently active character:

1. In regular mode, for each saved set worth keeping: wear it, "Copy this set as code…", and keep
   the codes somewhere. "Import a set from code…" brings one back.
2. Note which set is worn. "Save as new set…", name it `Falconer test`, and check the game's set
   picker shows it as the worn one. With no room for a new set, stop: don't delete one for this.
3. Switch to minimal, open the skills window (a slot of the Map's dock), and check the header says `Falconer test`.
4. Move one rule onto an empty slot so that a gap is left in the middle, and press **Save order
   to "Falconer test"**.
5. Close and reopen the window: the gap should still be there, the combat settings unchanged.
6. Back in regular mode, check `Falconer test` matches, then wear the original set and check it
   is as noted. Delete `Falconer test` when done.

## Action sets

One click, one message, as the game's set picker sends them. Main sends none when the sets are no
longer as the window showed them, or the bar is managed (`createActionSetMessage`).

| Click       | Message                            |
| ----------- | ---------------------------------- |
| Pick a set  | `select-action-bar-preset {index}` |
| Save as new | `save-action-bar-preset {name}`    |
| Delete      | `delete-action-bar-preset {index}` |
| Clear bar   | `clear-action-bar`                 |

- The game's limits: 20 sets, names of 24 characters. A name already taken is refused here:
  nothing says whether the server would overwrite that set.
- Switching is seen in recordings: the answers are `battle-settings-update`, `action-bar-update`
  and `action-bar-presets`, so a set brings its bar and combat settings, and no gear.
  `import-action-bar`'s `wear` only says whether the saved set goes on the bar.
- **Never seen on the wire:** save, delete and clear, read from the game's client only. Unknown:
  whether a newly saved set becomes the worn one, and which combat settings follow a delete.
- Left out: the builder, "Copy this set as code…" and "Import a set from code…" (the code format
  is the game's own).

First test, with the most recently active character, out of a hunt:

1. In regular mode, note which set is worn, the bar and the combat settings. For each set worth
   keeping, "Copy this set as code…" and keep the code.
2. In minimal, open the skills window. **Save as new…** `Falconer test`: it should appear in the picker.
   With 20 sets already, stop.
3. Make sure the picker shows `Falconer test`; pick it if it does not. Do not go on otherwise.
4. **Clear bar…**, check the question names `Falconer test`, confirm: the slots empty.
5. Switch to the set noted in step 1: its bar and combat settings should be back as noted.
6. Switch to `Falconer test`, **Delete…**, check the name, confirm: it leaves the picker and the
   bar goes to Default. Check Default's bar is unchanged.
7. Wear the set noted in step 1 again, and check it in regular mode.

## What each action allows

Everyone can check: your HP, mana and magic shield (percent or number), trapped, paralyzed.

| Actions                                              | Also                             |
| ---------------------------------------------------- | -------------------------------- |
| Healing spells, haste, charge (12), every potion     | On screen, Targeted by           |
| Magic Shield, Divine Empowerment, the 4 avatars      | Nearby (a count)                 |
| Blood Rage, Protector, Sharpshooter ("In range")     | Nearby (a count)                 |
| Single-target spells (21), single-target runes (5)   | Target HP                        |
| Area spells (26), area runes, Divine Grenade         | Enemies **at least**, Target HP  |
| Heal Friend, Nature's Embrace, Ultimate Healing Rune | Friend HP                        |
| Mass Healing                                         | Heal targets HP (×1–6), Allies ≥ |

- On screen, Targeted by and Nearby take any comparison. "+ Add condition" adds what the game
  adds: friend HP ≤ 40% for friend heals, area at least 2 (1 for nearby) where the action counts
  enemies, else your HP ≤ 50%.
- **Source: only the game's script.** No message says any of it; `action-bar-update` only shows
  what is stored. The rules above are our own code (`map/skills/allowedChecks.ts`). An id in no
  list gets only the checks everyone has, and its saved conditions are shown and kept.
- Seen in the live editor: Light Healing, Energy Wave, Magic Shield, Ultimate Healing Rune, Mana
  Potion. The rest is read from the code. Not known: what the server accepts beyond the editor.

## Messages

Minimal mode gets `action-bar-update` and `action-bar-presets` on entry (recordings of
2026-12-24). Seen the same day in regular mode (one test rule on an empty slot, removed
afterwards):

- `set-action-slot {slot, rule}` adds, edits, turns off or on, and replaces a slot; `rule: null`
  removes it. One click, one message, each answered by `action-bar-update` in 0.2–0.3 s.
- A rule that is off carries `enabled: false`; one that is on has no `enabled`.
- `action-bar-update {slots[20], managed, blocked[{slot, by}]}` holds the whole bar, empty slots as
  `null`. `action-fired {slot}` comes as rules fire.
- `request-action-bar-preset {index}` → `action-bar-preset-slots {index, name, slots[20], stance}`;
  `stance` is `{stance, movement, keepDistance, targetStrategy}`. A stored set keeps its gaps.
  After the test the active set equalled the live bar.
- Opening the configurator or the builder sends nothing.

The creatures' names for "Ignore monsters" come from the Cyclopedia: **+ Add** sends one
`cyclopedia-request` when the app has none. `excludedMonsters` holds their ids.

Read from the game's client only, never seen:

- `action-bar-presets {names, active}` also after a save or a delete, and `healMode`/`healName` on healing runes.
- `import-action-bar {name, slots, stance?, wear?, replace?}`: `wear: false` saves the set
  without putting it on the bar; `replace: true` overwrites the set of that name.
- With `managed: true` the game's page sends `set-action-bar-managed` by itself. We don't.

`rule`: `spellId` | `runeId` | `potionId`, `conditions[{subject, attribute, operator, value,
percent, count?}]`, `enabled?`, `excludedMonsters?`, `friendMode`/`friendName`,
`healMode`/`healName`.

## Cooldowns

The server says them: `player-vitals` and `player-stats` carry `cooldowns {attack, heal, support,
item, spells}`, each the ms left (`spells` by spell or rune id; a potion has none of its own). We
only show it (`core/actionBar/readCooldowns.ts`), and time nothing by ourselves. As the game's
page does, the whole length of a sweep is the longest time left seen since that cooldown began.

Which groups an action shares is only in the game's script, whose rules are ours in
`map/skills/getCooldownGroups.ts`:

- potion: item. Rune: item, plus healing (healing rune) or attack (any other).
- spell: support (the buffs, and the challenges, Divine Dazzle, Sap Strength, Expose Weakness),
  else attack (the attack and area spells), else healing.

A slot waits for the longest of its own cooldown and its groups'; a turned-off one shows none. The support list is read from
the scripts like the others; if its shape changes, spells show only their own cooldown.

## What is left

- The heal target, `action-fired` flashing its slot.
- The effect line of spells and runes ("Deals 942–1,372 damage to each enemy hit"): the game
  computes it with its own formulas from the character's skills, weapon and bonuses. Nothing to
  read; it would mean copying those formulas.
- "Show preview": the game draws the spell's area on a canvas with its outfits, effects and
  projectiles from its own script. It would need our own animation, the areas read from the
  script and the effect sprites from the library.
- A rune's or potion's gold cost per use.
- Set codes and the builder, stance and target settings, the preview animation,
  "Player by name", auto equip.

The window can open from elsewhere later (FAL-56).
