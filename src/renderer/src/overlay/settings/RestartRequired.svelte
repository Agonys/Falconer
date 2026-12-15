<script lang="ts">
  import CircleAlert from '@lucide/svelte/icons/circle-alert';

  interface Props {
    /** Closes and opens the app again, asking first if it asks before closing. */
    onRestart(): void;
  }

  let { onRestart }: Props = $props();
</script>

<!-- Under a setting whose saved value the app doesn't run with yet: it was read at start. -->
<div class="mt-2 flex items-center gap-2 text-xs">
  <span class="flex items-center gap-1 font-semibold text-loss">
    <CircleAlert size={14} aria-hidden="true" />
    Restart required
  </span>
  <button
    type="button"
    class="h-6 rounded-md border border-line-strong bg-surface-raised px-2 text-ink hover:border-focus"
    onclick={onRestart}
  >
    Restart now
  </button>
</div>
