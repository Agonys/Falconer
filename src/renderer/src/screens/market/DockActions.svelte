<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    /** The button that would send, once trading is built. */
    text: string;
    onCancel: () => void;
    /** What stands left of the buttons: totals and notes. */
    children: Snippet;
  }

  let { text, onCancel, children }: Props = $props();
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
    <!-- Wired to nothing: it can't be clicked, and nothing would be sent. -->
    <button
      type="button"
      class="h-7 flex-none rounded-md bg-focus px-2.5 text-xs font-bold text-surface opacity-45"
      disabled
    >
      {text}
    </button>
    <span class="text-[11px] text-ink-muted">Trading isn't built yet.</span>
  </div>
</div>
