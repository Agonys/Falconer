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
    'relative flex min-h-40 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border p-1.5',
    !stop && 'border-dashed border-line',
    stop && (isRunningHere ? 'border-focus bg-surface-raised' : 'border-line bg-surface-raised'),
  ]}
>
  <span class="absolute top-1.5 left-2 text-sm text-ink-muted">{position}</span>
  {#if stop}
    <button
      type="button"
      class="absolute top-1 right-1 flex size-6 items-center justify-center rounded-md text-ink-muted enabled:hover:bg-surface enabled:hover:text-ink disabled:opacity-40"
      aria-label="Remove {name} from the route"
      title="Remove from route"
      disabled={!canEdit}
      onclick={onRemove}
    >
      <X size={16} aria-hidden="true" />
    </button>
    <RoutePortrait {hunt} size={64} />
    <span class="line-clamp-2 text-center text-sm font-bold wrap-break-word" title={name}>{name}</span>
    {#if hunt}
      <select
        class="h-8 w-full min-w-0 rounded-md border border-line bg-surface px-1 text-sm disabled:opacity-60"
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
    <p class="text-center text-sm text-ink-muted">{isRequired ? 'Required' : 'Optional'}</p>
  {/if}
</li>
