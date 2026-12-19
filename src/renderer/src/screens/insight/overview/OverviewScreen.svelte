<script lang="ts">
  import { workspace } from '@renderer/stores/workspace.svelte';
  import CharacterCard from './CharacterCard.svelte';
  import { frameSpanClass, pageColumnsClass } from './overviewLayout';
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
  <!-- Its own container: the columns follow this width. -->
  <div class="@container">
    <div class={['grid grid-flow-row-dense items-start gap-3', pageColumnsClass(inGame.length)]}>
      {#each groups as group (group.key)}
        {#if group.members}
          <PartyFrame
            group={{ ...group, members: group.members }}
            spanClass={frameSpanClass(group.characters.length, inGame.length)}
            {now}
          />
        {:else}
          <div class="w-full max-w-2xl min-w-0">
            <CharacterCard entry={group.characters[0]} {now} />
          </div>
        {/if}
      {/each}
    </div>
  </div>
{:else}
  <p class="text-ink-muted">Nobody is in the game yet.</p>
{/if}

{#if notInGame.length > 0}
  <p class="text-xs text-ink-muted">Not in the game: {notInGame.join(', ')}.</p>
{/if}
