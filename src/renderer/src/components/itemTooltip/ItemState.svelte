<script lang="ts">
  import type { Gauge } from './describeGauges';

  interface Props {
    gauges: Gauge[];
    isBound: boolean;
    /** The most one drop gives. */
    max: number | null;
  }

  let { gauges, isBound, max }: Props = $props();
</script>

<div class="border-t border-line px-3 py-2">
  {#each gauges as { label, text, part, isLow } (label)}
    <div class="flex justify-between gap-2.5">
      <span class="text-ink-muted">{label}</span>
      <span class="whitespace-nowrap">{text}</span>
    </div>
    {#if part !== null}
      <div class="my-1 h-1 overflow-hidden rounded-sm bg-line" aria-hidden="true">
        <div class={['h-full', isLow ? 'bg-experience' : 'bg-ink']} style:width="{part * 100}%"></div>
      </div>
    {/if}
  {/each}
  {#if isBound}
    <p class="text-ink-muted">Bound to your character</p>
  {/if}
  {#if max}
    <p class="text-ink-muted">Up to {max} a drop</p>
  {/if}
</div>
