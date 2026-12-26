<script lang="ts">
  import ArrowDownToLine from '@lucide/svelte/icons/arrow-down-to-line';
  import { updateStatus } from '@renderer/stores/updateStatus.svelte';

  const status = $derived(updateStatus.status);
</script>

{#if status.kind === 'downloading'}
  <span
    class="flex h-tool-button-h items-center gap-1.5 rounded border border-line px-2 text-xs text-ink-muted tabular-nums [-webkit-app-region:no-drag]"
    title="Downloading {status.version}: it installs when you quit, or restart once it's ready"
  >
    <ArrowDownToLine size={14} aria-hidden="true" />
    {status.version} · {status.percent}%
  </span>
{:else if status.kind === 'ready'}
  <button
    type="button"
    class="flex h-tool-button-h items-center gap-1.5 rounded border border-focus px-2 text-xs font-semibold text-focus hover:bg-focus hover:text-surface [-webkit-app-region:no-drag]"
    title="{status.version} is ready: it installs when you quit, or restart now"
    onclick={() => updateStatus.restart()}
  >
    <ArrowDownToLine size={14} aria-hidden="true" />
    Restart to update
  </button>
{/if}
