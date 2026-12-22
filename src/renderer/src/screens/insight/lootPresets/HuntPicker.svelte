<script lang="ts">
  import Skull from '@lucide/svelte/icons/skull';
  import Star from '@lucide/svelte/icons/star';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { outfitIconUrl } from '@renderer/library/iconUrls';
  import { filterHunts } from '@renderer/screens/hunt/list/filterHunts';
  import type { HuntSummary } from '@shared/views/HuntSummary';

  interface Props {
    /** Already in the list's order: current, favourites, the rest. */
    hunts: HuntSummary[];
    chosenId: string;
    currentId: string | null;
    favoriteIds: readonly string[];
    /** How many items the page lists for the hunt. */
    itemCountOf: (hunt: HuntSummary) => number;
    onChoose: (huntId: string) => void;
    /** null: the stars can't be clicked, the game hasn't said the character's favourites. */
    onToggleFavorite: ((huntId: string, isFavorite: boolean) => void) | null;
  }

  let { hunts, chosenId, currentId, favoriteIds, itemCountOf, onChoose, onToggleFavorite }: Props = $props();

  let query = $state('');
  const shown = $derived(filterHunts(hunts, query));
</script>

<!-- A narrow window: a dropdown in the list's place. -->
<select
  class="w-full rounded-md border border-line-strong bg-surface-raised p-1.5 text-sm @min-[760px]:hidden"
  aria-label="Hunt"
  value={chosenId}
  onchange={(event) => onChoose(event.currentTarget.value)}
>
  {#each hunts as { id, name } (id)}
    <option value={id}>
      {favoriteIds.includes(id) ? '★ ' : ''}{name}{id === currentId ? ' (now)' : ''}
    </option>
  {/each}
</select>

<aside class="flex min-h-0 w-64 flex-none flex-col gap-2 @max-[760px]:hidden" aria-label="Hunts">
  <input
    type="search"
    class="rounded-md border border-line-strong bg-surface-sunken px-2 py-1 text-sm"
    placeholder="Search hunts"
    aria-label="Search hunts"
    bind:value={query}
  />
  <ul class="flex min-h-0 flex-col gap-0.5 overflow-auto">
    {#each shown as hunt, index (hunt.id)}
      {@const { id, name, monsters } = hunt}
      {@const face = monsters[0]}
      {@const count = itemCountOf(hunt)}
      {@const isFavorite = favoriteIds.includes(id)}
      {@const starLabel = `${isFavorite ? 'Remove' : 'Add'} ${name} ${isFavorite ? 'from' : 'to'} favourites`}
      <li class="relative">
        <button
          type="button"
          class={[
            'flex w-full items-center gap-2 rounded-md py-1.5 pr-9 pl-2 text-left text-sm',
            id === chosenId
              ? 'bg-line text-ink'
              : 'text-ink-muted hover:bg-line/60 hover:text-ink',
            id !== chosenId && index % 2 === 1 && 'bg-surface-raised',
          ]}
          aria-pressed={id === chosenId}
          onclick={() => onChoose(id)}
        >
          <span class="flex size-10 flex-none items-center justify-center">
            <GameIcon
              src={face && outfitIconUrl(face.outfitId, face.outfitColors ?? undefined)}
              fallback={Skull}
              size={40}
            />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate">{name}</span>
            <span class="block text-[11px] text-ink-muted">
              {count} {count === 1 ? 'item' : 'items'}
            </span>
          </span>
          {#if id === currentId}
            <span class="flex-none text-[10px] text-gold uppercase">Now</span>
          {/if}
        </button>
        <!-- Over the entry, not in it: a button can't hold another. -->
        <button
          type="button"
          class={[
            'absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded-md',
            'enabled:hover:bg-surface',
            isFavorite ? 'text-gold' : 'text-ink-muted disabled:opacity-40',
          ]}
          aria-label={starLabel}
          aria-pressed={isFavorite}
          title={onToggleFavorite ? starLabel : 'The game hasn’t said this character’s favourites yet'}
          disabled={!onToggleFavorite}
          onclick={() => onToggleFavorite?.(id, !isFavorite)}
        >
          <Star size={14} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </li>
    {:else}
      <li class="text-xs text-ink-muted">No hunts match.</li>
    {/each}
  </ul>
</aside>
