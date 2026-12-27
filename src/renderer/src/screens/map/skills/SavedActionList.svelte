<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import SearchField from '@renderer/navigation/SearchField.svelte';
  import { cyclopedia } from '@renderer/stores/cyclopedia.svelte';
  import { savedActions } from '@renderer/stores/savedActions.svelte';
  import type { ActionCatalog, ActionPlayer, SavedAction } from '@shared/views/ActionBar';
  import { getActionKind } from './allowedChecks';
  import { describeRequirements } from './describeAction';
  import { describeRule, getActionName } from './describeRule';
  import { getActionIconUrl } from './getActionIconUrl';
  import { listSavedActions } from './listSavedActions';
  import { SAVED_ACTION_DRAG_TYPE } from './savedActionDragType';

  interface Props {
    catalog: ActionCatalog;
    player: ActionPlayer;
    /** Nothing can be put on the bar; removing still works. */
    isDisabled: boolean;
    onApply: (key: string) => void;
  }

  let { catalog, player, isDisabled, onApply }: Props = $props();

  let search = $state('');
  const listed = $derived(listSavedActions(savedActions.list, catalog.actions, player, search));

  function describe({ action, conditions, isEnabled, excludedMonsters }: SavedAction): string {
    const rule = { [`${action.kind}Id`]: action.id, conditions };
    const ignored = (excludedMonsters ?? []).map(
      (id) => cyclopedia.all?.monsters[id]?.name ?? id,
    );

    return [
      describeRule(getActionKind(rule, catalog), rule),
      ignored.length > 0 && `Ignores ${ignored.join(', ')}`,
      !isEnabled && 'Off',
    ]
      .filter(Boolean)
      .join(' · ');
  }

  function startDrag(event: DragEvent, key: string): void {
    if (!event.dataTransfer) return;

    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData(SAVED_ACTION_DRAG_TYPE, key);
  }
</script>

<div class="flex h-full min-h-0 flex-col gap-1.5">
  <h5 class="border-b border-line pb-1 font-semibold">Configured</h5>
  <SearchField
    inputClass="h-7 rounded-md border border-line-strong bg-surface-sunken px-2"
    placeholder="Search configured"
    aria-label="Search configured"
    bind:value={search}
  />
  <ul class="flex min-h-0 flex-1 flex-col overflow-y-auto">
    {#each listed as { saved, action, isLocked } (saved.key)}
      {@const iconUrl = getActionIconUrl(saved.action, catalog)}
      {@const name = getActionName(saved.action.id, catalog)}
      {@const description = describe(saved)}
      {@const why = action
        ? `Requires: ${describeRequirements(action)}`
        : "Not in the game's list"}
      <li class="flex items-center gap-1">
        <button
          type="button"
          class={[
            'flex min-w-0 flex-1 items-center gap-2 rounded-md border border-transparent px-1 py-0.5 text-left enabled:hover:border-focus disabled:cursor-default',
            isLocked && 'opacity-40 grayscale',
          ]}
          disabled={isDisabled || isLocked}
          draggable={!isDisabled && !isLocked}
          title={`${name}\n${description}${isLocked ? `\n${why}` : ''}`}
          onclick={() => onApply(saved.key)}
          ondragstart={(event) => startDrag(event, saved.key)}
        >
          <span class="grid size-7 shrink-0 place-items-center">
            {#if iconUrl}
              <img
                class="pointer-events-none size-full object-contain [image-rendering:pixelated]"
                src={iconUrl}
                alt=""
              />
            {/if}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate font-semibold">{name}</span>
            <span class="block text-[10px] break-words text-ink-muted">{description}</span>
          </span>
        </button>
        <button
          type="button"
          class="shrink-0 p-1 text-ink-muted hover:text-loss"
          aria-label="Remove configured {name}: {description}"
          title="Remove from Configured"
          onclick={() => savedActions.remove(saved.key)}
        >
          <X size={12} aria-hidden="true" />
        </button>
      </li>
    {:else}
      <li class="text-ink-muted">
        {search.trim()
          ? 'Nothing matches your search.'
          : 'Nothing configured yet. “Add to Configured” in the editor keeps an action here.'}
      </li>
    {/each}
  </ul>
</div>
