<script lang="ts">
  import { DISPATCH_DESTINATIONS } from '@shared/dispatchLoot/buildDispatchRows';
  import type { BulkChoices } from '@shared/dispatchLoot/findBulkChoices';
  import type { DispatchDestination } from '@shared/views/DispatchLoot';

  interface Props {
    bulk: BulkChoices;
    onTake: (isTaken: boolean) => void;
    onMark: (destination: DispatchDestination) => void;
  }

  let { bulk, onTake, onMark }: Props = $props();

  const LABELS: Record<DispatchDestination, string> = {
    sell: 'Sell all',
    depot: 'Depot all',
    guild: 'Guild all',
  };
  const BUTTON_CLASSES =
    'min-h-7 rounded border border-line-strong px-2 text-[11px] enabled:hover:border-focus disabled:opacity-40';
</script>

<fieldset class="flex flex-wrap gap-1" aria-label="All listed items">
  <button
    type="button"
    class={BUTTON_CLASSES}
    disabled={!bulk.isKnown || bulk.takeIds.length === 0}
    onclick={() => onTake(bulk.isTakeAll)}
  >
    {bulk.isTakeAll ? 'Take all' : 'Take none'}
  </button>
  {#each DISPATCH_DESTINATIONS as destination (destination)}
    <button
      type="button"
      class={BUTTON_CLASSES}
      disabled={bulk.markIds[destination].length === 0}
      title="Marks every listed item that can go there"
      onclick={() => onMark(destination)}
    >
      {LABELS[destination]}
    </button>
  {/each}
</fieldset>
