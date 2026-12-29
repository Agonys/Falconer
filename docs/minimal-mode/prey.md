# The Prey screen

The Prey screen (minimal mode only, `screens/prey/`): the game's three prey slots side by side
(wrapping when narrow), with the prey cards (wildcards / most) and the gold carried above them.
The data is `prey-state` (after `welcome`, after every prey action, and each minute while prey
time runs), the gold `player-inventory` and `inventory-delta`; `OwnConnections` pushes them as
the `prey` view (`stores/ownViews`).

- **Selection:** the nine monsters; the ones in the hunt the character is on now have a gold border
  and a "Hunting" mark (explained on hover), following the hunt as it changes; none in the city, at a
  boss or while the hunt is unknown (the `huntEntry` view's `huntId` in the `hunt-catalog`, matched by name,
  whatever the difficulty, which the game doesn't name for a running hunt). Clicking one is only ours and shows the boost it would get
  (the slot's `bonus`, which comes before the pick). Beside it, badges name the hunts the monster is
  in (from the `hunt-catalog` already told, matched by name; four at most, the last being "+x" with
  the rest on hover; none for a monster in no hunt). "Select" sends one `prey-pick`, "New list"
  one `prey-list-reroll` (free from `freeRerollAt`, else `rerollPrice` gold). While a click is
  unanswered its slot is covered by a spinner and can't be used, and the others' actions are off
  (until the next `prey-state` or a refusal, 5 s at most).
- **Active:** time left and its bar, the monster, the boost and its stars (coloured by level, as
  item rarities). "New list" asks first, since it cancels the prey.
- **Prey time runs only on a hunt** (any scenario but `main-city`): in the recordings it stands
  still in the city and drops 60 s a minute on a hunt. `instance-enter` rebases it
  (`core/prey/rebasePrey.ts`).
- **Locked:** slot 2 without premium, slot 3 without the store's slot; unlocked, they work as
  slot 1.
- **Not ours yet** (shown off): bonus reroll, "Pick any creature", "Auto bonus reroll", "Lock
  prey monster", premium and the store. A slot left in "Pick any creature" (`list-selection`) by
  the game's page says to finish there.
- The boosts are `damage`, `defense`, `experience` and `loot`, described in our own words
  (`describePreyBonus.ts`); another one is shown under the game's name.
