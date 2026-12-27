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
    'relative flex min-w-0 items-center gap-2 rounded-lg border p-1.5 @min-[31rem]:min-h-40 @min-[31rem]:flex-col @min-[31rem]:justify-center @min-[31rem]:gap-1',
    !stop && 'border-dashed border-line',
    stop && (isRunningHere ? 'border-focus bg-surface-raised' : 'border-line bg-surface-raised'),
  ]}
>
  <span
    class="w-5 shrink-0 text-center text-sm text-ink-muted @min-[31rem]:absolute @min-[31rem]:top-1.5 @min-[31rem]:left-2 @min-[31rem]:w-auto"
  >
    {position}
  </span>
  {#if stop}
    <button
      type="button"
      class="order-last flex size-6 shrink-0 items-center justify-center @min-[31rem]:absolute @min-[31rem]:top-1 @min-[31rem]:right-1 rounded-md text-ink-muted enabled:hover:bg-surface enabled:hover:text-ink disabled:opacity-40"
      aria-label="Remove {name} from the route"
      title="Remove from route"
      disabled={!canEdit}
      onclick={onRemove}
    >
      <X size={16} aria-hidden="true" />
    </button>
    <RoutePortrait {hunt} size={64} />
    <div class="flex min-w-0 flex-1 flex-col gap-1 @min-[31rem]:w-full @min-[31rem]:flex-none">
      <span
        class="line-clamp-2 text-sm font-bold wrap-break-word @min-[31rem]:text-center"
        title={name}
      >
        {name}
      </span>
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
    </div>
  {:else}
    <p class="text-sm text-ink-muted @min-[31rem]:text-center">
      {isRequired ? 'Required' : 'Optional'}
    </p>
  {/if}
</li>
