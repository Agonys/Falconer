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
</script>

<ul class="flex flex-col gap-1.5">
  {#each ranked as entry (entry.hunt.id)}
    {@const { hunt, monsters, killsLeft, timeMs, laps } = entry}
    {@const reason = whyNot(hunt)}
    <li>
      <button
        type="button"
        class="flex w-full flex-col gap-1.5 rounded-lg border border-line bg-surface-raised px-3 py-2 text-left enabled:hover:border-focus"
        disabled={!canEdit || reason !== null}
        onclick={() => onAdd(entry)}
      >
        <span class="flex w-full items-center gap-3">
          <RoutePortrait {hunt} size={64} />
          <span class="min-w-0 flex-1">
            <span class="block text-base font-bold wrap-break-word">{hunt.name}</span>
            {#if reason}
              <span class="block text-sm font-bold">{reason}</span>
            {/if}
          </span>
          {#if killsLeft !== null}
            <span class="shrink-0 text-right tabular-nums">
              <span class="block text-lg leading-tight font-bold">{format(killsLeft)}</span>
              <span class="block text-sm text-ink-muted">kills left</span>
              {#if timeMs !== null}
                <span
                  class="block text-sm"
                  title={laps === null
                    ? 'Rough: from your own kills per minute in this hunt'
                    : 'Rough: from your own laps of this hunt on a route'}
                >
                  ~{formatFreeIn(timeMs)}{laps === null ? '' : ` · ${format(laps)} laps`}
                </span>
              {/if}
            </span>
          {/if}
        </span>
        {#if monsters.length > 0}
          <!-- A line a monster: its kills into the stage, what's left and the rough time. -->
          <span
            class="grid w-full grid-cols-[minmax(0,1fr)_auto_auto_auto] gap-x-3 text-sm tabular-nums"
          >
            {#each monsters as monster (monster.name)}
              <span class="truncate" title={monster.name}>{monster.name}</span>
              <span class="text-right">{format(monster.progress)} / {format(monster.size)}</span>
              <span class="text-right text-ink-muted">{format(monster.left)} left</span>
              <span class="text-right text-ink-muted">
                {monster.timeMs === null ? '' : `~${formatFreeIn(monster.timeMs)}`}
              </span>
            {/each}
          </span>
        {:else}
          <span class="block text-sm text-ink-muted">
            {hunt.monsters.map(({ name }) => name).join(' · ')}
          </span>
        {/if}
      </button>
    </li>
  {:else}
    <li class="text-sm text-ink-muted">No hunts match.</li>
  {/each}
</ul>
