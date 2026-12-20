<script lang="ts">
  import Crown from '@lucide/svelte/icons/crown';
  import Lock from '@lucide/svelte/icons/lock';
  import type { PreySlot } from '@shared/views/Prey';

  interface Props {
    unlock: PreySlot['unlock'];
  }

  let { unlock }: Props = $props();

  const isPremium = $derived(unlock === 'premium');
</script>

<div class="flex min-h-64 flex-1 flex-col items-center justify-center gap-4 p-3 text-center">
  <span class="grid size-20 place-items-center rounded-full bg-surface">
    {#if isPremium}
      <Crown size={36} aria-hidden="true" />
    {:else}
      <Lock size={36} aria-hidden="true" />
    {/if}
  </span>
  <p class="max-w-64">
    {isPremium
      ? 'A premium subscription unlocks this slot, and keeps it while the subscription runs.'
      : "The store's Permanent Prey Slot unlocks this slot forever."}
  </p>
  <button type="button" class="min-h-9 rounded-md border border-line-strong px-4 py-2 opacity-50" disabled>
    {isPremium ? 'Get premium' : 'Unlock in the store via regular mode'}
  </button>
</div>
