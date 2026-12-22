<script lang="ts">
  import Package from '@lucide/svelte/icons/package';
  import GameIcon from '@renderer/components/GameIcon.svelte';
  import { itemIconUrl } from '@renderer/library/iconUrls';
  import { DEPOT_SORT_CATEGORIES } from '@shared/views/depotSortCategories';

  interface Props {
    /** null: all. */
    active: string | null;
    onChoose: (category: string | null) => void;
  }

  let { active, onChoose }: Props = $props();

  function classes(isActive: boolean): string {
    const border = isActive ? 'border-focus bg-surface-raised' : 'border-line hover:border-focus';

    return `grid h-8 min-w-8 place-items-center rounded-md border ${border}`;
  }
</script>

<fieldset class="flex min-w-0 flex-wrap gap-1" aria-label="Item categories">
  <button
    type="button"
    class="{classes(active === null)} px-2"
    aria-pressed={active === null}
    title="All items"
    onclick={() => onChoose(null)}
  >
    All
  </button>
  {#each DEPOT_SORT_CATEGORIES as category (category.key)}
    <button
      type="button"
      class={classes(active === category.key)}
      aria-label={category.title}
      aria-pressed={active === category.key}
      title={category.title}
      onclick={() => onChoose(category.key)}
    >
      <GameIcon src={itemIconUrl(category.iconItemId)} fallback={Package} size={24} />
    </button>
  {/each}
</fieldset>
