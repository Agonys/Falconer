<script lang="ts">
  import { describeDamageTaken } from '@renderer/screens/hunt/detail/describeDamageTaken';

  interface Props {
    /** Percent of each damage it resists. */
    elements: Record<string, number>;
  }

  let { elements }: Props = $props();

  function pickColor(percent: number): { bar: string; text: string } {
    if (percent < 100) return { bar: 'bg-gain', text: 'text-gain' };
    if (percent > 100) return { bar: 'bg-loss', text: 'text-loss' };

    return { bar: 'bg-ink-muted', text: 'text-ink-muted' };
  }
</script>

<!-- How much of each damage it takes: 100% is normal, green less, red more. -->
<dl class="grid gap-x-4 gap-y-0.5 text-xs @min-[760px]:grid-cols-2">
  {#each describeDamageTaken(elements) as { element, label, percent } (element)}
    {@const color = pickColor(percent)}
    <div class="flex items-center gap-1.5" title="{label}: takes {percent}% damage">
      <dt class="w-14 flex-none">{label}</dt>
      <dd class="flex min-w-0 flex-1 items-center gap-1.5">
        <span class="h-1.5 flex-1 overflow-hidden rounded-full bg-line-strong" aria-hidden="true">
          <span class={['block h-full', color.bar]} style:width="{Math.min(100, percent)}%"></span>
        </span>
        <span class={['w-9 text-right font-bold tabular-nums', color.text]}>{percent}%</span>
      </dd>
    </div>
  {/each}
</dl>
