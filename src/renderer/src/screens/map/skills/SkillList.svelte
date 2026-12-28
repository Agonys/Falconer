<script lang="ts">
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import type {
    ActionCatalog,
    ActionIdKind,
    ActionPlayer,
    CatalogAction,
  } from '@shared/views/ActionBar';
  import { untrack } from 'svelte';
  import { describeCost, describeRequirements } from './describeAction';
  import { getActionIconUrl } from './getActionIconUrl';
  import { listActions } from './listActions';

  interface Props {
    catalog: ActionCatalog;
    player: ActionPlayer;
    /** The action the editor shows: marked, and its tab opens first. */
    selected: { kind: ActionIdKind; id: string } | null;
    isDisabled: boolean;
    onPick: (action: CatalogAction) => void;
  }

  let { catalog, player, selected, isDisabled, onPick }: Props = $props();

  const TABS: [ActionIdKind, string][] = [
    ['spell', 'Spells'],
    ['rune', 'Runes'],
    ['potion', 'Items'],
  ];

  let tab = $state<ActionIdKind>(untrack(() => selected?.kind ?? 'spell'));
  let search = $state('');
  const listed = $derived(listActions(catalog.actions, tab, player, search));
  /** Where "Still locked" begins; -1 with nothing locked. */
  const firstLocked = $derived(listed.findIndex(({ isLocked }) => isLocked));

  function describeGate({ level, magicLevel }: CatalogAction): string {
    if (level) return `level ${level}`;

    return magicLevel ? `ml ${magicLevel}` : '';
  }
</script>

<div class="flex h-full min-h-0 flex-col gap-1.5">
  <div class="flex gap-3 border-b border-line">
    {#each TABS as [kind, label] (kind)}
      <button
        type="button"
        class={['border-b-2 pb-1', tab === kind ? 'border-focus' : 'border-transparent text-ink-muted']}
        aria-pressed={tab === kind}
        onclick={() => (tab = kind)}
      >
        {label}
      </button>
    {/each}
  </div>
  <SearchField
    inputClass="h-7 rounded-md border border-line-strong bg-surface-sunken px-2"
    placeholder="Search"
    aria-label="Search"
    bind:value={search}
  />
  <ul class="flex min-h-0 flex-1 flex-col overflow-y-auto">
    {#each listed as { action, isLocked }, index (action.id)}
      {@const iconUrl = getActionIconUrl(action, catalog)}
      {#if firstLocked > 0 && index === 0}
        <li class="text-[10px] text-ink-muted uppercase">Available</li>
      {/if}
      {#if index === firstLocked}
        <li class="text-[10px] text-ink-muted uppercase">Still locked</li>
      {/if}
      <li>
        <button
          type="button"
          class={[
            'flex w-full items-center gap-2 rounded-md border px-1 py-0.5 text-left enabled:hover:border-focus disabled:cursor-default',
            selected?.id === action.id ? 'border-focus' : 'border-transparent',
            isLocked && 'opacity-40 grayscale',
          ]}
          aria-pressed={selected?.id === action.id}
          disabled={isDisabled || isLocked}
          title={isLocked ? `Requires: ${describeRequirements(action)}` : undefined}
          onclick={() => onPick(action)}
        >
          <span class="grid size-7 shrink-0 place-items-center">
            {#if iconUrl}
              <img class="size-full object-contain [image-rendering:pixelated]" src={iconUrl} alt="" />
            {/if}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate font-semibold">{action.name}</span>
            <span class="block text-[10px] text-ink-muted">{describeCost(action)}</span>
          </span>
          <span class="text-[10px] text-ink-muted">{describeGate(action)}</span>
        </button>
      </li>
    {:else}
      <li class="text-ink-muted">Nothing matches your search.</li>
    {/each}
  </ul>
</div>
