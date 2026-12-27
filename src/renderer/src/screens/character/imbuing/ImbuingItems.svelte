<script lang="ts">
  import ItemCell from '@renderer/screens/character/ItemCell.svelte';
  import ImbuingSlot from './ImbuingSlot.svelte';
  import type { ImbuingItem } from './listImbuingItems';

  interface Props {
    items: ImbuingItem[];
    onPick: (uid: number, slot: number) => void;
  }

  let { items, onPick }: Props = $props();
</script>

<ul>
  {#each items as { item, target, where, slots } (target.uid)}
    <li class="flex items-center gap-2.5 border-b border-line px-3 py-1.5">
      <ItemCell {item} />
      <div class="min-w-0 flex-1">
        <p class="truncate first-letter:uppercase">{item.stats.name}</p>
        <p class="text-[11px] text-ink-muted">{where}</p>
      </div>
      <!-- A slot is its place: the buttons are keyed by it. -->
      {#each slots as imbuement, index (index)}
        <ImbuingSlot {imbuement} onPick={() => onPick(target.uid, index)} />
      {/each}
    </li>
  {:else}
    <li class="p-3 text-ink-muted">Nothing you carry or wear can hold an imbuement.</li>
  {/each}
</ul>
