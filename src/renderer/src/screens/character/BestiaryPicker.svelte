<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import type { SheetMonster } from '@shared/views/CharacterSheet';

  /** More only make the window longer: typing narrows them down. */
  const RESULT_LIMIT = 30;

  interface Props {
    slotId: string | null;
    trackedIds: ReadonlySet<string>;
    onPick: (monster: SheetMonster) => void;
  }

  let { slotId, trackedIds, onPick }: Props = $props();

  let query = $state('');

  const results = $derived.by(() => {
    const wanted = query.trim().toLowerCase();

    return Object.entries(cyclopedia.all?.monsters ?? {})
      .filter(([id, { name }]) => !trackedIds.has(id) && name.toLowerCase().includes(wanted))
      .map(([id, { name, outfitId, outfitColors }]) => ({ id, name, outfitId, outfitColors }))
      .sort((first, second) => first.name.localeCompare(second.name));
  });
</script>

{#if !cyclopedia.all}
  <p class="text-xs text-ink-muted">
    {slotId && cyclopedia.isAsked(slotId)
      ? 'Asked the game for its monsters…'
      : 'The list of monsters isn’t available: the character has to be in the game.'}
  </p>
{:else}
  <SearchField
    inputClass="min-h-8 rounded-md border border-line-strong bg-surface-sunken px-2 text-xs"
    placeholder="Search monsters"
    aria-label="Search monsters"
    autocomplete="off"
    {@attach (input) => input.focus()}
    bind:value={query}
  />
  <ul class="flex max-h-60 flex-col overflow-y-auto">
    {#each results.slice(0, RESULT_LIMIT) as monster (monster.id)}
      <li>
        <button
          type="button"
          class="flex w-full items-center gap-2 rounded-md px-1 text-left text-xs hover:bg-line"
          onclick={() => onPick(monster)}
        >
          <GameIcon
            src={outfitIconUrl(monster.outfitId, monster.outfitColors ?? undefined)}
            fallback={Skull}
          />
          <span class="min-w-0 truncate">{monster.name}</span>
        </button>
      </li>
    {:else}
      <li class="text-xs text-ink-muted">No monsters match.</li>
    {/each}
  </ul>
  {#if results.length > RESULT_LIMIT}
    <p class="text-[11px] text-ink-muted">{results.length - RESULT_LIMIT} more: type to narrow.</p>
  {/if}
{/if}
