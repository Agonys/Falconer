<script lang="ts">
  import { isViewAvailable } from '@renderer/definitions/views';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { ViewDefinition } from '@renderer/types/view';

  interface Props {
    title: string;
    views: ViewDefinition[];
    expanded: boolean;
  }

  let { title, views, expanded }: Props = $props();

  const focused = $derived(workspace.focusedCharacter);

  function unavailableReason(view: ViewDefinition): string {
    if (!focused) return `${view.label}: sign in first`;

    return focused.mode === 'regular'
      ? `${view.label}: switch ${focused.name} to minimal mode to use it here`
      : `${view.label}: only for characters on the game page`;
  }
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
    {@const isAvailable = focused !== null && isViewAvailable(view, focused.mode)}
    <button
      type="button"
      class={[
        'flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-left whitespace-nowrap',
        'enabled:hover:bg-surface disabled:text-ink-muted disabled:opacity-40',
        focused?.viewId === view.id && 'font-semibold text-focus',
      ]}
      disabled={!isAvailable}
      title={isAvailable ? (expanded ? undefined : view.label) : unavailableReason(view)}
      onclick={() => focused && workspace.openView(focused.id, view.id)}
    >
      <view.icon class="flex-none" size={18} aria-hidden="true" />
      {#if expanded}
        <span>{view.label}</span>
      {/if}
    </button>
  {/each}
</section>
