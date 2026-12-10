<script lang="ts">
  import type { ViewDefinition } from './types';
  import { isViewAvailable } from './views';
  import { workspace } from './workspace.svelte';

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

<section class="group" aria-label={title}>
  {#if expanded}
    <h2 class="title">{title}</h2>
  {:else}
    <hr class="divider" />
  {/if}

  {#each views as view (view.id)}
    {@const isAvailable = focused !== null && isViewAvailable(view, focused.mode)}
    <button
      type="button"
      class="item"
      class:active={focused?.viewId === view.id}
      disabled={!isAvailable}
      title={isAvailable ? (expanded ? undefined : view.label) : unavailableReason(view)}
      onclick={() => focused && workspace.openView(focused.id, view.id)}
    >
      <view.icon class="icon" size={18} aria-hidden="true" />
      {#if expanded}
        <span class="label">{view.label}</span>
      {/if}
    </button>
  {/each}
</section>

<style>
  .group {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .title {
    margin: 8px 4px 2px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }

  .divider {
    width: 100%;
    margin: 6px 0;
    border: 0;
    border-top: 1px solid var(--border);
  }

  .item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border: 1px solid transparent;
    border-radius: var(--radius);
    background: none;
    text-align: left;
    white-space: nowrap;
  }

  .item:disabled {
    color: var(--ink-muted);
    opacity: 0.4;
    cursor: default;
  }

  .item:hover:not(:disabled) {
    background: var(--surface);
  }

  .item.active {
    color: var(--focus);
    font-weight: 600;
  }

  .item :global(.icon) {
    flex: none;
  }
</style>
