<script lang="ts">
  import RoutePortrait from './RoutePortrait.svelte';
  import type { RankedHunt } from './rankBestiaryHunts';

  interface Props {
    ranked: RankedHunt[];
    canAdd: boolean;
    onAdd: (ranked: RankedHunt) => void;
  }

  let { ranked, canAdd, onAdd }: Props = $props();

  function format(count: number): string {
    return count.toLocaleString('en-US');
  }
</script>

<ul class="flex flex-col gap-1">
  {#each ranked as entry (entry.hunt.id)}
    {@const { hunt, monsters, killsLeft } = entry}
    <li>
      <button
        type="button"
        class="flex w-full items-center gap-2 rounded-lg border border-line bg-surface-raised px-2 py-1.5 text-left enabled:hover:border-focus disabled:opacity-60"
        disabled={!canAdd || hunt.isClosed}
        onclick={() => onAdd(entry)}
      >
        <RoutePortrait {hunt} />
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-bold">
            {hunt.name}{hunt.isClosed ? ' · Closed' : ''}
          </span>
          <span class="block text-xs text-ink-muted">
            {#if monsters.length > 0}
              {monsters.map(({ name, left }) => `${name} ${format(left)}`).join(' · ')}
            {:else}
              {hunt.monsters.map(({ name }) => name).join(' · ')}
            {/if}
          </span>
        </span>
        {#if killsLeft !== null}
          <span class="shrink-0 text-right text-sm tabular-nums">
            {format(killsLeft)}<span class="block text-[11px] text-ink-muted">kills left</span>
          </span>
        {/if}
      </button>
    </li>
  {:else}
    <li class="text-sm text-ink-muted">No hunts match.</li>
  {/each}
</ul>
