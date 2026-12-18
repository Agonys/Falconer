<script lang="ts">
  import LoaderCircle from '@lucide/svelte/icons/loader-circle';
  import { ownConnections } from '@renderer/stores/ownConnections.svelte';
  import { describeLoading } from './describeLoading';

  interface Props {
    /** Undefined only for a character no slot holds: nothing to reconnect. */
    slotId: string | undefined;
    /** What the view waits for once our socket is in the game: "the map". */
    awaited: string;
  }

  let { slotId, awaited }: Props = $props();

  const step = $derived(
    describeLoading(slotId ? ownConnections.statuses[slotId] : undefined, awaited),
  );
</script>

<!-- The one panel every minimal screen shows while it has nothing to show. -->
<div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
  {#if step.isWaiting}
    <LoaderCircle class="animate-spin text-ink-muted" size={24} aria-hidden="true" />
  {/if}
  <p class="text-ink-muted" role="status">{step.text}</p>
  {#if step.detail}
    <p class="max-w-sm text-xs text-ink-muted">{step.detail}</p>
  {/if}
  {#if slotId && !step.isWaiting}
    <button
      type="button"
      class="h-7 rounded-md border border-line-strong bg-surface px-2.5 text-xs text-ink hover:border-focus"
      onclick={() => slotId && ownConnections.connect(slotId)}
    >
      Reconnect
    </button>
  {/if}
</div>
