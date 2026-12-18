<script lang="ts">
  import type { LootRarity } from '@shared/views/HuntSummary';
  import { groupLoot } from './groupLoot';
  import LootIcon from './LootIcon.svelte';
  import { RARITY_CLASSES } from './rarityClasses';

  interface Props {
    loot: Array<{ itemId: number; rarity: LootRarity; name?: string; max?: number | null }>;
    /** Two rarities side by side, each with its icons under its name. */
    columns?: boolean;
  }

  let { loot, columns = false }: Props = $props();

  const groups = $derived(groupLoot(loot));
</script>

<!-- A group per rarity: its name, then the icons. -->
<div class={columns ? 'grid grid-cols-2 gap-x-2 gap-y-1.5' : 'flex flex-col gap-2'}>
  {#each groups as { rarity, items } (rarity)}
    <!-- An odd number of rarities: the last takes the whole row. -->
    <div
      class={[
        'flex min-w-0 items-start',
        columns ? 'flex-col gap-1 last:odd:col-span-full' : 'gap-2',
      ]}
    >
      <h6
        class={[
          'flex flex-none items-center gap-1 text-xs capitalize',
          !columns && 'w-20 py-2',
          RARITY_CLASSES[rarity].text,
        ]}
      >
        <span aria-hidden="true">◆</span>{rarity}
      </h6>
      <ul class={['flex max-w-full min-w-0 flex-wrap', columns ? 'gap-0.5' : 'gap-1']} aria-label="{rarity} loot">
        {#each items as item, index (index)}
          <li class="flex"><LootIcon {...item} /></li>
        {/each}
      </ul>
    </div>
  {:else}
    <p class="col-span-full text-xs text-ink-muted">The game lists no loot here.</p>
  {/each}
</div>
