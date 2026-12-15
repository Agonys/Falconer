<script lang="ts">
  import { workspace } from '@renderer/stores/workspace.svelte';
  import CharacterCard from './CharacterCard.svelte';
  import { groupByParty, type OverviewCharacter } from './overviewModel';
  import PartyFrame from './PartyFrame.svelte';

  /** The hunt clocks and rates move on their own, between the game's messages. */
  let now = $state(Date.now());
  $effect(() => {
    const timer = setInterval(() => {
      now = Date.now();
    }, 1000);

    return () => clearInterval(timer);
  });

  const inGame = $derived(
    workspace.slots.flatMap((slot): OverviewCharacter[] => {
      const character = slot.character;
      const said = workspace.inGame[slot.id];

      return character && said ? [{ slotId: slot.id, character, inGame: said }] : [];
    }),
  );
  const groups = $derived(groupByParty(inGame));
  const notInGame = $derived(
    workspace.slots.flatMap((slot) =>
      slot.character && !workspace.inGame[slot.id] ? [slot.character.name] : [],
    ),
  );
</script>

<!-- TEMPORARY prototype: every character at once, by party, each once. -->
{#if groups.length > 0}
  <div class="flex flex-wrap items-start gap-3">
    {#each groups as group (group.key)}
      {#if group.members}
        <PartyFrame group={{ ...group, members: group.members }} {now} />
      {:else}
        <div class="max-w-md min-w-0" style:flex="1 1 300px">
          <CharacterCard entry={group.characters[0]} {now} />
        </div>
      {/if}
    {/each}
  </div>
{:else}
  <p class="text-ink-muted">Nobody is in the game yet.</p>
{/if}

{#if notInGame.length > 0}
  <p class="text-xs text-ink-muted">Not in the game: {notInGame.join(', ')}.</p>
{/if}
