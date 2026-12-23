<script lang="ts">
  import LoadingSpinner from '@renderer/components/LoadingSpinner.svelte';

  interface Props {
    /** `the monsters`. */
    what: string;
    /** The game was asked and hasn't answered. */
    isAsked: boolean;
    /** The player's click: one message. */
    onLoad: () => void;
  }

  let { what, isAsked, onLoad }: Props = $props();
</script>

<!-- What the game only sends when asked, before it came. Nothing asks by itself. -->
<div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
  {#if isAsked}
    <div aria-hidden="true"><LoadingSpinner size="lg" class="text-ink-muted" /></div>
    <p class="text-ink-muted" role="status">Asked the game for {what}…</p>
  {:else}
    <p class="text-ink-muted" role="status">The game hasn’t sent {what} yet.</p>
    <button
      type="button"
      class="h-8 rounded-md border border-line-strong bg-surface px-3 text-xs hover:border-focus"
      onclick={onLoad}
    >
      Load {what}
    </button>
  {/if}
</div>
