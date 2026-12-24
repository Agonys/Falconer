<script lang="ts">
  import Gift from '@lucide/svelte/icons/gift';
  import { dailyRewards } from '@renderer/stores/dailyRewards.svelte';

  interface Props {
    slotId: string;
  }

  let { slotId }: Props = $props();
</script>

<!-- Its own row above the screen, so it covers nothing and doesn't scroll away. -->
{#if dailyRewards.isPutOff(slotId)}
  <button
    type="button"
    class="mb-0.5 flex min-h-7 flex-none items-center justify-center gap-1.5 rounded border border-gold/60 bg-gold/10 px-2 text-xs font-semibold text-gold hover:border-gold"
    aria-haspopup="dialog"
    onclick={() => dailyRewards.reopen(slotId)}
  >
    <Gift size={14} aria-hidden="true" />Daily reward pending
  </button>
{/if}
