<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    text: string;
    /** Sends. */
    onConfirm: () => void;
    /** Nothing can be sent right now. */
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
  <button
    type="button"
    class="h-7 flex-none rounded-md bg-focus px-2.5 text-xs font-bold text-surface disabled:opacity-45"
    disabled={isBlocked}
    onclick={onConfirm}
  >
    {text}
  </button>
</div>
