<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    text: string;
    /** Sends. Absent: trading isn't built there, and the button is dead. */
    onConfirm?: () => void;
    /** With `onConfirm`: nothing can be sent right now. */
    isBlocked?: boolean;
    onCancel: () => void;
    /** What stands left of the buttons: totals and notes. */
    children: Snippet;
  }

  let { text, onConfirm, isBlocked = false, onCancel, children }: Props = $props();
</script>

<!-- Wraps in a narrow card: the primary button goes under. -->
<div class="flex flex-wrap items-center gap-x-2 gap-y-1.5">
  <div class="mr-auto min-w-0">{@render children()}</div>
  <button
    type="button"
    class="h-7 flex-none rounded-md border border-line-strong px-2.5 text-xs hover:border-focus"
    onclick={onCancel}
  >
    Cancel
  </button>
  <div class="flex items-center gap-2">
    <button
      type="button"
      class="h-7 flex-none rounded-md bg-focus px-2.5 text-xs font-bold text-surface disabled:opacity-45"
      disabled={!onConfirm || isBlocked}
      onclick={onConfirm}
    >
      {text}
    </button>
    {#if !onConfirm}
      <span class="text-[11px] text-ink-muted">Trading isn't built yet.</span>
    {/if}
  </div>
</div>
