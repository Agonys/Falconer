<script lang="ts">
  import ReferralsWindow from './ReferralsWindow.svelte';

  interface Props {
    slotId: string;
  }

  let { slotId }: Props = $props();

  let isOpen = $state(false);
</script>

<button
  type="button"
  class="flex h-8 items-center rounded-md border border-line-strong px-3 text-xs font-semibold hover:border-focus"
  aria-haspopup="dialog"
  onclick={() => (isOpen = true)}
>
  Referrals
</button>

{#if isOpen}
  <ReferralsWindow {slotId} onClose={() => (isOpen = false)} />
{/if}
