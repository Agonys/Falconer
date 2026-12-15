<script lang="ts">
  import type { ViewDefinition } from '@renderer/types/view';

  interface Props {
    title: string;
    views: ViewDefinition[];
    expanded: boolean;
    isActive(view: ViewDefinition): boolean;
    /** Why it can't be opened now, or null when it can. */
    unavailableReason(view: ViewDefinition): string | null;
    onOpen(view: ViewDefinition): void;
  }

  let { title, views, expanded, isActive, unavailableReason, onOpen }: Props = $props();
</script>

<section class="flex flex-col gap-0.5" aria-label={title}>
  {#if expanded}
    <h2 class="mx-1 mt-2 mb-0.5 text-[11px] font-bold tracking-[0.06em] text-ink-muted uppercase">
      {title}
    </h2>
  {:else}
    <hr class="my-1.5 w-full border-line" />
  {/if}

  {#each views as view (view.id)}
    {@const reason = unavailableReason(view)}
    <button
      type="button"
      class={[
        'flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-left whitespace-nowrap',
        'enabled:hover:bg-surface disabled:text-ink-muted disabled:opacity-40',
        isActive(view) && 'font-semibold text-focus',
      ]}
      disabled={reason !== null}
      aria-current={isActive(view) ? 'page' : undefined}
      title={reason ?? (expanded ? undefined : view.label)}
      onclick={() => onOpen(view)}
    >
      <view.icon class="flex-none" size={18} aria-hidden="true" />
      {#if expanded}
        <span>{view.label}</span>
      {/if}
    </button>
  {/each}
</section>
