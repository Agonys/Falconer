<script lang="ts">
  import LogIn from '@lucide/svelte/icons/log-in';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Slot } from '@renderer/types/slot';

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
<div
  class="flex h-full flex-col items-center justify-center gap-2 p-4 text-center"
  bind:this={screen}
>
  <span class="flex text-ink-muted"><LogIn size={28} aria-hidden="true" /></span>

  {#if slot.isLoggedIn}
    <h3 class="mt-1 text-base font-bold">Not in game</h3>
    <p class="text-ink-muted">
      {slot.rememberedName ? `${slot.rememberedName}'s account` : 'This account'} is still logged in.
    </p>
  {:else}
    <h3 class="mt-1 text-base font-bold">Not logged in</h3>
    <p class="text-ink-muted">Sign in on the site's page to bring a character here.</p>
  {/if}

  <div class="mt-2 flex flex-wrap justify-center gap-2">
    <button
      type="button"
      class="rounded-md border border-focus bg-focus px-3.5 py-[7px] font-semibold text-surface"
      onclick={() => workspace.openSitePage(slot.id)}
    >
      {actionLabel}
    </button>
  </div>

  {#if isFocused}
    <p class="mt-1.5 text-xs text-ink-muted">
      Press
      <kbd
        class="rounded border border-b-2 border-line-strong bg-surface-sunken px-1.5 py-px font-sans text-[11px] text-ink"
        >Enter</kbd
      >
      to {actionLabel.toLowerCase()}
    </p>
  {/if}

  {#if slot.isLoggedIn}
    <p class="mt-3 text-xs text-ink-muted">To use another account here, log out on the site's page.</p>
  {/if}
</div>
