<script lang="ts">
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { RARITY_CLASSES } from '@renderer/screens/hunt/loot/rarityClasses';
  import { RARITY_ORDER } from '@renderer/screens/hunt/loot/rarityOrder';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import { Logger } from '@renderer/utils/Logger';
  import type { DropHistory } from '@shared/views/DropHistory';
  import type { LootRarity } from '@shared/views/HuntSummary';
  import { onMount } from 'svelte';
  import CategoryFilter from './CategoryFilter.svelte';
  import { badgeOf } from './characterBadges';
  import DropsTable from './DropsTable.svelte';
  import DropsTiles from './DropsTiles.svelte';
  import { listCategoryChoices } from './dropCategory';
  import {
    countByRarity,
    type DropPeriod,
    entriesOf,
    listDrops,
    listLatestDrops,
    totalsOf,
  } from './dropModel';
  import { formatSessionTime } from './formatDropTimes';
  import LatestDrops from './LatestDrops.svelte';
  import { DEFAULT_DROP_SORT, nextDropSort, sortDrops } from './sortDrops';
  import { summarizeTotals } from './summarizeTotals';

  const TICK_MS = 1000;
  const TABS = [
    { id: 'table', label: 'Drops' },
    { id: 'latest', label: 'Latest drops' },
  ] as const;

  // Replaced whole on each read: no deep proxies.
  let history = $state.raw<DropHistory | null>(null);
  let now = $state(Date.now());
  let chosen = $state<string | null>(null);
  let period = $state<DropPeriod>('session');
  let category = $state<string | null>(null);
  let rarity = $state<LootRarity | null>(null);
  let query = $state('');
  let sort = $state.raw(DEFAULT_DROP_SORT);
  let tab = $state<(typeof TABS)[number]['id']>('table');

  const open = $derived(
    workspace.slots.flatMap(({ character }) => (character ? [character.name] : [])),
  );
  // Only the characters open now, over either period; the others' counts stay kept.
  const character = $derived(chosen !== null && open.includes(chosen) ? chosen : null);
  const scope = $derived({ characters: character ? [character] : open, period });
  const filters = $derived({ category, rarity, query });

  const totals = $derived(
    history && summarizeTotals(history, scope, workspace.notableRarity, now),
  );
  const rows = $derived(history ? sortDrops(listDrops(history, scope, filters), sort) : []);
  const counts = $derived(history && countByRarity(history, scope, filters));
  const latest = $derived(
    history ? listLatestDrops(history, scope.characters, filters, now) : [],
  );
  const hasLoot = $derived(
    history !== null && entriesOf(history, scope).some((entry) => totalsOf(entry, scope).length),
  );
  const sessionTime = $derived(
    history &&
      summarizeTotals(history, { ...scope, period: 'session' }, workspace.notableRarity, now)
        .sessionMs,
  );
  const isFiltered = $derived(category !== null || rarity !== null || query.trim() !== '');

  function read(): void {
    window.falconer
      .invoke('drops:view', null)
      .then((view) => (history = view))
      .catch((error: unknown) => Logger.error('drop history not read', error));
  }

  function clearFilters(): void {
    category = null;
    rarity = null;
    query = '';
  }

  onMount(() => {
    const stop = window.falconer.subscribe('drops:changed', read);
    const tick = setInterval(() => (now = Date.now()), TICK_MS);
    read();

    return () => {
      stop();
      clearInterval(tick);
    };
  });

  function chip(isActive: boolean): string {
    const colours = isActive
      ? 'border-focus bg-surface-raised'
      : 'border-line text-ink-muted hover:border-focus';

    return `flex items-center gap-1.5 rounded-md border px-3 py-1 text-sm ${colours}`;
  }
</script>

<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
  <fieldset class="flex gap-1" aria-label="Period">
    <button
      type="button"
      class={chip(period === 'session')}
      aria-pressed={period === 'session'}
      onclick={() => (period = 'session')}
    >
      <span class="flex items-baseline gap-1.5">
        Current session
        {#if sessionTime}
          <span class="font-mono text-xs text-ink-muted tabular-nums">
            {formatSessionTime(sessionTime)}
          </span>
        {/if}
      </span>
    </button>
    <button
      type="button"
      class={chip(period === 'all')}
      aria-pressed={period === 'all'}
      onclick={() => (period = 'all')}
    >
      All history
    </button>
  </fieldset>
  <fieldset class="flex flex-wrap gap-1" aria-label="Character">
    <button
      type="button"
      class={chip(character === null)}
      aria-pressed={character === null}
      onclick={() => (chosen = null)}
    >
      All
    </button>
    {#each open as name (name)}
      {@const badge = badgeOf(name, open)}
      <button
        type="button"
        class={chip(character === name)}
        aria-pressed={character === name}
        onclick={() => (chosen = name)}
      >
        <span
          class={['grid size-4.5 place-items-center rounded text-[10px] font-bold', badge.classes]}
          aria-hidden="true"
        >
          {badge.initial}
        </span>
        {name}
      </button>
    {/each}
  </fieldset>
  <SearchField
    class="ml-auto min-w-48"
    inputClass="rounded-md border border-line-strong bg-surface-sunken px-2 py-1 text-sm"
    placeholder="Search items"
    aria-label="Search items"
    bind:value={query}
  />
</div>

{#if history && totals && counts}
  <DropsTiles {totals} />

  <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
    <fieldset class="flex flex-wrap gap-1" aria-label="Rarity">
      {#each RARITY_ORDER as option (option)}
        <button
          type="button"
          class={[
            'flex h-8 items-center gap-1.5 rounded-md border px-2 text-xs capitalize',
            RARITY_CLASSES[option].text,
            rarity === option
              ? [RARITY_CLASSES[option].border, 'bg-surface-raised']
              : 'border-line hover:border-focus',
          ]}
          aria-pressed={rarity === option}
          onclick={() => (rarity = rarity === option ? null : option)}
        >
          <span class="flex items-baseline gap-1.5">
            {option}
            <span class="font-mono tabular-nums">{counts[option].toLocaleString('en-US')}</span>
          </span>
        </button>
      {/each}
    </fieldset>
    <CategoryFilter
      choices={listCategoryChoices(history)}
      active={category}
      onChoose={(choice) => (category = choice)}
    />
  </div>

  <fieldset class="hidden gap-1 @max-[900px]:flex" aria-label="Panel">
    {#each TABS as { id, label } (id)}
      <button type="button" class={chip(tab === id)} aria-pressed={tab === id} onclick={() => (tab = id)}>
        {label}
      </button>
    {/each}
  </fieldset>
  <div class="flex min-h-64 flex-1 gap-3">
    <section
      class={[
        'flex min-h-0 min-w-0 flex-3 flex-col gap-2',
        tab !== 'table' && '@max-[900px]:hidden',
      ]}
      aria-label="Drops"
    >
      {#if rows.length > 0}
        <DropsTable
          {history}
          {rows}
          names={open}
          {sort}
          onSort={(column) => (sort = nextDropSort(sort, column))}
        />
      {:else if hasLoot && isFiltered}
        <div class="flex flex-col items-start gap-2 text-sm text-ink-muted" role="status">
          <p>No drops match these filters.</p>
          <button type="button" class={chip(false)} onclick={clearFilters}>Clear filters</button>
        </div>
      {:else}
        <p class="text-sm text-ink-muted" role="status">
          {#if open.length === 0}
            No character is open. Open one to see its drops.
          {:else if period === 'all'}
            Nothing recorded yet. Drops are kept from the moment a character hunts in Falconer.
          {:else}
            No items yet this session.
          {/if}
        </p>
      {/if}
    </section>
    <section
      class={[
        'flex min-h-0 min-w-0 flex-1 flex-col gap-2',
        tab !== 'latest' && '@max-[900px]:hidden',
      ]}
      aria-label="Latest drops"
    >
      <LatestDrops {history} rows={latest} names={open} {now} />
    </section>
  </div>
{/if}
