<script lang="ts">
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { bestiaryPages } from '@renderer/stores/bestiaryPages.svelte';
  import BestiarySortMenu from './BestiarySortMenu.svelte';
  import type { BestiaryMonster } from './listBestiaryMonsters';
  import { listCategories } from './listCategories';

  interface Props {
    characterId: string;
    /** All of them: the counts don't follow the search. */
    monsters: BestiaryMonster[];
    /** The player's click; null: every category. */
    onChoose: (category: string | null) => void;
    onSortChange: () => void;
  }

  let { characterId, monsters, onChoose, onSortChange }: Props = $props();

  const page = $derived(bestiaryPages.get(characterId));
  const categories = $derived(listCategories(monsters));
</script>

{#snippet entry(category: string | null, count: number)}
  <button
    type="button"
    class={[
      'flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm',
      category === page.category
        ? 'bg-line text-ink'
        : 'text-ink-muted hover:bg-line/60 hover:text-ink',
    ]}
    aria-pressed={category === page.category}
    onclick={() => onChoose(category)}
  >
    <span class="min-w-0 truncate">{category ?? 'All monsters'}</span>
    <span class="flex-none text-xs tabular-nums">{count}</span>
  </button>
{/snippet}

<!-- The search, the sort menu and the categories at the tiles' left; in a narrow pane, the categories
     are a dropdown above them. -->
<aside
  class="flex min-h-0 w-52 flex-none flex-col gap-2 @max-[760px]:w-44 @max-[520px]:w-full @max-[520px]:flex-row"
  aria-label="Monster categories"
>
  <div class="flex min-w-0 flex-none gap-2 @max-[520px]:flex-1">
    <SearchField
      class="min-w-0 flex-1"
      inputClass="h-10 rounded-lg border border-line bg-surface-raised px-3 text-sm"
      placeholder="Search monsters"
      aria-label="Search monsters"
      spellcheck="false"
      bind:value={() => page.query, (query) => bestiaryPages.change(characterId, { query })}
    />
    <BestiarySortMenu onChange={onSortChange} />
  </div>
  <select
    class="h-10 min-w-0 rounded-lg border border-line bg-surface-raised px-2 text-sm @min-[520px]:hidden"
    aria-label="Category"
    value={page.category ?? ''}
    onchange={(event) => onChoose(event.currentTarget.value || null)}
  >
    <option value="">All monsters ({monsters.length})</option>
    {#each categories as { name, count } (name)}
      <option value={name}>{name} ({count})</option>
    {/each}
  </select>
  <ul class="flex min-h-0 flex-col gap-0.5 overflow-y-auto @max-[520px]:hidden">
    <li>{@render entry(null, monsters.length)}</li>
    {#each categories as { name, count } (name)}
      <li>{@render entry(name, count)}</li>
    {/each}
  </ul>
</aside>
