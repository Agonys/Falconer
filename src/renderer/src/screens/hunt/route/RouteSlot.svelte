<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import type { HuntRouteStop } from '@shared/views/HuntRoute';
  import type { HuntSummary } from '@shared/views/HuntSummary';
  import RoutePortrait from './RoutePortrait.svelte';

  interface Props {
    /** From 1. */
    position: number;
    stop: HuntRouteStop | undefined;
    hunt: HuntSummary | undefined;
    isRequired: boolean;
    isRunningHere: boolean;
    canEdit: boolean;
    onChooseTier: (tier: number) => void;
    onRemove: () => void;
  }

  let {
    position,
    stop,
    hunt,
    isRequired,
    isRunningHere,
    canEdit,
    onChooseTier,
    onRemove,
  }: Props = $props();

  const name = $derived(hunt?.name ?? stop?.huntId ?? '');
</script>

<li
  class={[
    'flex min-h-18 flex-col justify-center gap-1 rounded-lg border p-1.5',
    !stop && 'border-dashed border-line',
    stop && (isRunningHere ? 'border-focus bg-surface-raised' : 'border-line bg-surface-raised'),
  ]}
>
  {#if stop}
    <div class="flex items-center gap-1.5">
      <span class="w-4 shrink-0 text-center text-xs text-ink-muted">{position}</span>
      <RoutePortrait {hunt} />
      <span class="min-w-0 flex-1 truncate text-sm" title={name}>{name}</span>
      <button
        type="button"
        class="flex size-6 shrink-0 items-center justify-center rounded-md text-ink-muted enabled:hover:bg-surface enabled:hover:text-ink disabled:opacity-40"
        aria-label="Remove {name} from the route"
        title="Remove from route"
        disabled={!canEdit}
        onclick={onRemove}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
    {#if hunt}
      <select
        class="h-7 w-full rounded-md border border-line bg-surface px-1 text-xs disabled:opacity-60"
        aria-label="Difficulty of {name}"
        value={stop.tier}
        disabled={!canEdit}
        onchange={(event) => onChooseTier(Number(event.currentTarget.value))}
      >
        {#each hunt.tiers as tier (tier.index)}
          <option value={tier.index} disabled={tier.isClosed}>{tier.name}</option>
        {/each}
      </select>
    {/if}
  {:else}
    <p class="text-center text-xs text-ink-muted">
      {position} · {isRequired ? 'Required' : 'Optional'}
    </p>
  {/if}
</li>
