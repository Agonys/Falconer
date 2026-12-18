<script lang="ts">
  import { formatCompactNumber } from '@renderer/utils/formatCompactNumber';
  import HuntFace from './HuntFace.svelte';
  import type { HuntMeasure, RecordedHunt } from './rankHunts';

  interface Props {
    title: string;
    /** Best first: the place in it is the rank shown, searched for or not. */
    hunts: RecordedHunt[];
    /** The ones the search keeps. */
    shownIds: Set<string>;
    measure: HuntMeasure;
    selectedId: string | null;
    /** The player's own pick: the list scrolls to it. */
    pickedId: string | null;
    hoveredId: string | null;
    onSelect: (huntId: string) => void;
    onHover: (huntId: string | null) => void;
  }

  let { title, hunts, shownIds, measure, selectedId, pickedId, hoveredId, onSelect, onHover }: Props =
    $props();

  let list = $state<HTMLOListElement>();
  const rows = $derived(
    hunts
      .map((hunt, index) => ({ hunt, rank: index + 1 }))
      .filter(({ hunt }) => shownIds.has(hunt.id)),
  );

  // The selected hunt comes into the list's own view; the pane doesn't move.
  $effect(() => {
    // Both read first, so a new selection or another ranking runs this again.
    if (!pickedId || rows.length === 0) return;

    const row = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list || !row) return;

    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  });

  function valueColor(value: number): string {
    if (measure === 'experiencePerHour') return 'text-ink';

    return value < 0 ? 'text-loss' : 'text-gold';
  }
</script>

<section class="flex min-w-0 flex-col gap-1.5" aria-label={title}>
  <h4 class="text-sm font-bold">{title}</h4>
  <ol class="relative flex h-96 flex-col gap-0.5 overflow-auto" bind:this={list}>
    {#each rows as { hunt, rank } (hunt.id)}
      <li>
        <button
          type="button"
          class={[
            'flex w-full items-center gap-2 rounded-lg border px-2 py-1 text-left text-sm',
            hunt.id === selectedId ? 'border-focus bg-focus/15' : 'border-transparent',
            hunt.id !== selectedId && hunt.id === hoveredId && 'bg-line',
          ]}
          aria-pressed={hunt.id === selectedId}
          title={hunt.name}
          onclick={() => onSelect(hunt.id)}
          onpointerenter={() => onHover(hunt.id)}
          onpointerleave={() => onHover(null)}
        >
          <span class="w-5 flex-none text-right text-xs text-ink-muted tabular-nums">{rank}</span>
          <span class="flex rounded-md bg-surface-sunken">
            <HuntFace monster={hunt.face} />
          </span>
          <span class={['min-w-0 flex-1 truncate', hunt.id === selectedId && 'font-bold']}>
            {hunt.name}
          </span>
          <span class={['font-bold whitespace-nowrap tabular-nums', valueColor(hunt[measure])]}>
            {formatCompactNumber(hunt[measure])}
          </span>
        </button>
      </li>
    {/each}
  </ol>
</section>
