<script lang="ts">
  import { ELEMENT_LOOKS } from '@renderer/components/itemTooltip/elementLooks';
  import type { CompactStat } from './describeCompactStats';

  interface Props {
    stats: CompactStat[];
  }

  let { stats }: Props = $props();

  const TONE_CLASSES = { gain: 'text-gain', loss: 'text-loss', tier: 'text-forge-dust' };

  let hiddenCount = $state(0);

  const whole = $derived(
    stats
      .map(({ label, value, element }) => {
        const damage = element ? `+${element.damage} ${element.element}` : '';

        return [label, value, damage].filter(Boolean).join(' ');
      })
      .join(' · '),
  );

  /** How many badges the rows shown leave out. */
  function countHidden(list: HTMLUListElement): () => void {
    const observer = new ResizeObserver(() => {
      const badges = [...list.children] as HTMLElement[];
      hiddenCount = badges.filter((badge) => badge.offsetTop >= list.clientHeight).length;
    });
    observer.observe(list);

    return () => observer.disconnect();
  }
</script>

<!-- Two rows at most, one in a short pane, where the offers need the height; hover says all. -->
<div class="flex flex-none items-end gap-1 text-xs" title={whole}>
  <!-- Built anew with other badges: the count is taken again. -->
  {#key whole}
    <ul
      class="relative flex max-h-11 min-w-0 flex-1 flex-wrap gap-1 overflow-hidden [@container_market_(max-height:420px)]:max-h-5"
      {@attach countHidden}
    >
      {#each stats as { label, value, tone, isRequirement, element } (`${label} ${value}`)}
        {@const look = element && ELEMENT_LOOKS[element.element]}
        <li
          class={[
            'flex h-5 flex-none items-center gap-1 rounded-md border px-1.5 whitespace-nowrap',
            isRequirement ? 'border-dashed border-line-strong' : 'border-line bg-surface-raised',
          ]}
        >
          {#if label}
            <span class="text-ink-muted">{label}</span>
          {/if}
          {#if value}
            <span class={['font-bold', tone && TONE_CLASSES[tone]]}>{value}</span>
          {/if}
          {#if element}
            <span class={['font-bold', look?.classes]}>
              +{element.damage}
              <span role="img" aria-label="{element.element} damage">
                {look?.icon ?? element.element}
              </span>
            </span>
          {/if}
        </li>
      {/each}
    </ul>
  {/key}
  <!-- Its place is always kept, so showing it moves no badge. -->
  <span class={['w-6 flex-none text-right text-ink-muted', hiddenCount === 0 && 'invisible']}>
    +{hiddenCount}
  </span>
</div>
