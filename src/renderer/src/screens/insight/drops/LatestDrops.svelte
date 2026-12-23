<script lang="ts">
  import { RARITY_CLASSES } from '@renderer/screens/hunt/loot/rarityClasses';
  import type { DropHistory } from '@shared/views/DropHistory';
  import CharacterBadges from './CharacterBadges.svelte';
  import DropItemIcon from './DropItemIcon.svelte';
  import type { LatestDrop } from './dropModel';
  import { formatAgo } from './formatDropTimes';

  interface Props {
    history: DropHistory;
    /** The latest on top. */
    rows: LatestDrop[];
    names: readonly string[];
    /** Ticks each second. */
    now: number;
  }

  let { history, rows, names, now }: Props = $props();
</script>

<h3 class="text-base font-bold">
  Latest drops <span class="text-xs font-normal text-ink-muted">last 5 minutes</span>
</h3>
<ul class="flex min-h-0 flex-col gap-0.5 overflow-auto" aria-label="Latest drops">
  {#each rows as { itemId, name, rarity, count, owners, at }, index (itemId)}
    <li class={['flex items-center gap-2 rounded-md p-1', index % 2 === 1 && 'bg-surface-raised']}>
      <DropItemIcon {itemId} {name} {rarity} facts={history.items[itemId]} materials={history} />
      <span class="min-w-0 flex-1">
        <span class="block truncate text-xs font-semibold capitalize">
          {name}{count > 1 ? ` ×${count.toLocaleString('en-US')}` : ''}
        </span>
        {#if rarity}
          <span class={['block text-[11px] capitalize', RARITY_CLASSES[rarity].text]}>
            {rarity}
          </span>
        {/if}
      </span>
      <span class="flex flex-none flex-col items-end gap-0.5">
        <CharacterBadges {owners} {names} />
        <span class="text-[11px] text-ink-muted tabular-nums">{formatAgo(now - at)}</span>
      </span>
    </li>
  {:else}
    <li class="text-xs text-ink-muted">Nothing in the last 5 minutes.</li>
  {/each}
</ul>
