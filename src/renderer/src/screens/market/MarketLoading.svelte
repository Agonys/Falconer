<script lang="ts">
  import LoadingSpinner from '@renderer/components/LoadingSpinner.svelte';
  import { marketRequests } from '@renderer/stores/marketRequests.svelte';
  import type { MarketAction } from '@shared/views/Market';

  interface Props {
    slotId: string;
    /** What is waited for. */
    action: MarketAction;
  }

  let { slotId, action }: Props = $props();

  const isUnanswered = $derived(marketRequests.stateOf(slotId, action) === 'unanswered');
</script>

<div class="m-auto flex flex-col items-center gap-2">
  {#if isUnanswered}
    <p class="text-xs text-ink-muted" role="status">The game hasn’t answered.</p>
    <button
      type="button"
      class="rounded-md border border-line-strong px-3 py-1 text-xs hover:border-focus"
      onclick={() => marketRequests.send(slotId, action)}
    >
      Try again
    </button>
  {:else}
    <LoadingSpinner size="lg" class="text-ink-muted" />
  {/if}
</div>
