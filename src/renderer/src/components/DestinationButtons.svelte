<script lang="ts">
  import { DISPATCH_DESTINATIONS } from '@shared/dispatchLoot/buildDispatchRows';
  import type { DispatchDestination } from '@shared/views/DispatchLoot';

  interface Props {
    /** Where the item is marked to go; null: it isn't dispatched. */
    active: DispatchDestination | null;
    /** Why it can't go there; null: it can. */
    whyNot: (destination: DispatchDestination) => string | null;
    /** null: the mark is taken off. */
    onChoose: (destination: DispatchDestination | null) => void;
  }

  let { active, whyNot, onChoose }: Props = $props();

  const LABELS: Record<DispatchDestination, string> = {
    sell: 'Sell',
    depot: 'Depot',
    guild: 'Guild',
  };
  const HINTS: Record<DispatchDestination, string> = {
    sell: 'Sold at the city shop',
    depot: 'Carried to your depot',
    guild: 'Delivered to the guild bank',
  };
</script>

<fieldset class="flex flex-none gap-0.5" aria-label="Destination">
  {#each DISPATCH_DESTINATIONS as destination (destination)}
    {@const isActive = active === destination}
    {@const reason = whyNot(destination)}
    <button
      type="button"
      class={[
        'min-h-7 rounded border px-1.5 text-[11px] enabled:hover:border-focus disabled:opacity-40',
        isActive ? 'border-focus bg-line text-ink' : 'border-line text-ink-muted',
      ]}
      aria-pressed={isActive}
      disabled={reason !== null && !isActive}
      title={reason ?? (isActive ? 'Click again to not dispatch it' : HINTS[destination])}
      onclick={() => onChoose(isActive ? null : destination)}
    >
      {LABELS[destination]}
    </button>
  {/each}
</fieldset>
