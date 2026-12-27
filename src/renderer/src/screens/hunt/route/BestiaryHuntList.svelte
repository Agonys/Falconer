<script lang="ts">
  import { formatFreeIn } from '@renderer/screens/prey/formatPreyTime';
  import RoutePortrait from './RoutePortrait.svelte';
  import type { RankedHunt } from './rankBestiaryHunts';

  interface Props {
    ranked: RankedHunt[];
    /** Whether the route can be changed at all right now. */
    canEdit: boolean;
    isRouteFull: boolean;
    onAdd: (ranked: RankedHunt) => void;
  }

  let { ranked, canEdit, isRouteFull, onAdd }: Props = $props();

  /** Why this hunt can't be added; null when it can. */
  function whyNot({ isClosed, tiers }: RankedHunt['hunt']): string | null {
    if (isClosed || (tiers.length > 0 && tiers.every((tier) => tier.isClosed)))
      return "Closed by the game's operators";

    return isRouteFull ? 'Route full: remove a hunt to add this one' : null;
  }

  function format(count: number): string {
    return count.toLocaleString('en-US');
  }

  /** `Rat 1,203 (~2h 5m)`; without a rate, no time. */
  function describe({ name, left, timeMs }: RankedHunt['monsters'][number]): string {
    const time = timeMs === null ? '' : ` (~${formatFreeIn(timeMs)})`;

    return `${name} ${format(left)}${time}`;
  }
</script>

<ul class="flex flex-col gap-1">
  {#each ranked as entry (entry.hunt.id)}
    {@const { hunt, monsters, killsLeft, timeMs, laps } = entry}
    {@const reason = whyNot(hunt)}
    <li>
      <button
        type="button"
        class="flex w-full items-center gap-2 rounded-lg border border-line bg-surface-raised px-2 py-1.5 text-left enabled:hover:border-focus"
        disabled={!canEdit || reason !== null}
        onclick={() => onAdd(entry)}
      >
        <RoutePortrait {hunt} />
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-bold">
            {hunt.name}
          </span>
          <span class="block text-xs text-ink-muted">
            {#if monsters.length > 0}
              {monsters.map(describe).join(' · ')}
            {:else}
              {hunt.monsters.map(({ name }) => name).join(' · ')}
            {/if}
          </span>
          {#if reason}
            <span class="block text-xs font-bold">{reason}</span>
          {/if}
        </span>
        {#if killsLeft !== null}
          <span class="shrink-0 text-right text-sm tabular-nums">
            {format(killsLeft)}<span class="block text-[11px] text-ink-muted">kills left</span>
            {#if timeMs !== null}
              <span
                class="block text-xs"
                title={laps === null
                  ? 'Rough: from your own kills per minute in this hunt'
                  : 'Rough: from your own laps of this hunt on a route'}
              >
                ~{formatFreeIn(timeMs)}{laps === null ? '' : ` · ${format(laps)} laps`}
              </span>
            {/if}
          </span>
        {/if}
      </button>
    </li>
  {:else}
    <li class="text-sm text-ink-muted">No hunts match.</li>
  {/each}
</ul>
