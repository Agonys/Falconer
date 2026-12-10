<script lang="ts">
  import LogIn from '@lucide/svelte/icons/log-in';
  import { settingsStore } from './settings/settingsStore.svelte';
  import type { Slot } from './types';
  import { workspace } from './workspace.svelte';

  interface Props {
    slot: Slot;
  }

  let { slot }: Props = $props();

  const SIGN_IN_KEY = 'Enter';

  const isFocused = $derived(workspace.focusedSlotId === slot.id);

  let screen: HTMLDivElement | undefined = $state();

  const actionLabel = $derived(slot.isLoggedIn ? 'Open the character list' : 'Sign in');

  /** Enter in the focused empty slot does what its main button does. */
  function handleKeydown(event: KeyboardEvent): void {
    if (event.key !== SIGN_IN_KEY || !isFocused || settingsStore.isOpen) return;
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || event.repeat) return;

    // This screen's own buttons and any text field handle their own Enter. A focused tile
    // doesn't: Enter right after clicking the empty slot's tile should still sign in.
    const target = event.target instanceof HTMLElement ? event.target : null;

    if (target?.closest('input, textarea, select')) return;
    if (target && screen?.contains(target)) return;

    event.preventDefault();
    workspace.openSitePage(slot.id);
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- Our own screen, not a page: the site's page loads only when asked for. -->
<div class="empty-slot" bind:this={screen}>
  <span class="icon"><LogIn size={28} aria-hidden="true" /></span>

  {#if slot.isLoggedIn}
    <h3 class="title">Not in game</h3>
    <p class="text">
      {slot.rememberedName ? `${slot.rememberedName}'s account` : 'This account'} is still logged in.
    </p>
  {:else}
    <h3 class="title">Not logged in</h3>
    <p class="text">Sign in on the site's page to bring a character here.</p>
  {/if}

  <div class="actions">
    <button type="button" class="primary" onclick={() => workspace.openSitePage(slot.id)}>
      {actionLabel}
    </button>
  </div>

  {#if isFocused}
    <p class="hint">Press <kbd>Enter</kbd> to {actionLabel.toLowerCase()}</p>
  {/if}

  {#if slot.isLoggedIn}
    <p class="note">To use another account here, log out on the site's page.</p>
  {/if}
</div>

<style>
  .empty-slot {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 100%;
    padding: 16px;
    text-align: center;
  }

  .icon {
    display: flex;
    color: var(--ink-muted);
  }

  .title {
    margin: 4px 0 0;
    font-size: 16px;
  }

  .text {
    margin: 0;
    color: var(--ink-muted);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 8px;
  }

  .hint {
    margin: 6px 0 0;
    font-size: 12px;
    color: var(--ink-muted);
  }

  kbd {
    padding: 1px 6px;
    border: 1px solid var(--border-strong);
    border-bottom-width: 2px;
    border-radius: 4px;
    background: var(--surface-sunken);
    font-family: inherit;
    font-size: 11px;
    color: var(--ink);
  }

  .note {
    margin: 12px 0 0;
    font-size: 12px;
    color: var(--ink-muted);
  }

  .primary {
    padding: 7px 14px;
    border-radius: var(--radius);
    font-weight: 600;
  }

  .primary {
    border: 1px solid var(--focus);
    background: var(--focus);
    color: var(--surface);
  }
</style>
