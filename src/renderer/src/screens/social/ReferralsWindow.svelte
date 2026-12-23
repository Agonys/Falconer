<script lang="ts">
  import LoadingSpinner from '@renderer/components/LoadingSpinner.svelte';
  import { Logger } from '@renderer/utils/Logger';
  import type { ReferralsView } from '@shared/views/Referrals';
  import { onMount } from 'svelte';

  interface Props {
    slotId: string;
    onClose: () => void;
  }

  let { slotId, onClose }: Props = $props();

  const COPIED_MS = 2_500;

  let dialog: HTMLDivElement | undefined = $state();
  /** undefined while asked; null when it couldn't be read. */
  let view = $state.raw<ReferralsView | null | undefined>(undefined);
  let copyState = $state<'idle' | 'copied' | 'failed'>('idle');
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;

  const percent = $derived(`${Number(((view?.rate ?? 0) * 100).toFixed(1))}%`);

  // Asked each time the window opens, as the game does.
  onMount(() => {
    dialog?.focus();
    window.falconer
      .invoke('game-views:referrals', { slotId })
      .then((answer) => (view = answer))
      .catch((error: unknown) => {
        Logger.error('referrals not read', error);
        view = null;
      });

    return () => clearTimeout(copiedTimer);
  });

  async function copy(link: string): Promise<void> {
    clearTimeout(copiedTimer);
    try {
      await navigator.clipboard.writeText(link);
      copyState = 'copied';
      copiedTimer = setTimeout(() => (copyState = 'idle'), COPIED_MS);
    } catch (error) {
      Logger.error('invite link not copied', error);
      copyState = 'failed';
    }
  }

  function formatDate(atMs: number): string {
    return atMs > 0 ? new Date(atMs).toLocaleDateString() : '';
  }

  const BUTTON =
    'min-h-8 rounded-md border border-line-strong bg-surface-raised px-3 text-xs hover:border-focus';

  /** Set by a press on the backdrop, cleared when it is released inside the window (a drag). */
  let pressStartedOnBackdrop = false;

  function isOnBackdrop(event: Event): boolean {
    return event.target === event.currentTarget;
  }
</script>

<!-- Over the pane alone, like the Character screen's windows. -->
<!-- biome-ignore lint/a11y/noStaticElementInteractions: A mouse shortcut for Close: Escape and the button inside are the keyboard's way. -->
<div
  role="presentation"
  class="absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-2"
  onpointerdown={(event) => {
    pressStartedOnBackdrop = isOnBackdrop(event);
  }}
  onpointerup={(event) => {
    pressStartedOnBackdrop &&= isOnBackdrop(event);
  }}
  onclick={(event) => {
    if (pressStartedOnBackdrop && isOnBackdrop(event)) onClose();
  }}
>
  <div
    bind:this={dialog}
    class="flex max-h-full w-[26rem] max-w-full flex-col gap-2 overflow-auto rounded-lg border border-line-strong bg-surface p-3 outline-none"
    role="dialog"
    aria-label="Referrals"
    tabindex="-1"
    onkeydown={(event) => {
      if (event.key === 'Escape') onClose();
    }}
  >
    <h4 class="text-sm font-semibold">Referrals</h4>

    {#if view === undefined}
      <LoadingSpinner size="md" class="self-center text-ink-muted" />
    {:else if view === null}
      <p class="text-xs text-loss" role="alert">
        Your invite summary couldn't be loaded. Close this and try again in a moment.
      </p>
    {:else}
      {@const { link, invited } = view}
      <p class="text-xs text-ink-muted">
        {#if view.isPaying}
          Every time a friend you invited buys coins, you earn {percent} of what they pay.
        {:else}
          Invites are recorded, but this server is not paying commissions right now.
        {/if}
      </p>

      <div class="flex gap-2">
        <input
          type="text"
          readonly
          class="min-h-8 min-w-0 flex-1 rounded-md border border-line bg-surface-raised px-2 text-xs"
          aria-label="Your invite link"
          value={link}
          onfocus={(event) => event.currentTarget.select()}
        />
        <button type="button" class={BUTTON} onclick={() => copy(link)}>
          {copyState === 'copied' ? 'Copied' : 'Copy'}
        </button>
      </div>
      {#if copyState === 'failed'}
        <p class="text-xs text-loss" role="alert">The link couldn't be copied: copy it by hand.</p>
      {/if}

      <dl class="flex gap-6 text-xs">
        <div>
          <dt class="text-ink-muted">Friends invited</dt>
          <dd class="text-sm font-bold tabular-nums">{view.invitedTotal.toLocaleString()}</dd>
        </div>
        <div>
          <dt class="text-ink-muted">Coins earned</dt>
          <dd class="text-sm font-bold text-gold tabular-nums">
            {view.coinsEarned.toLocaleString()}
          </dd>
        </div>
      </dl>

      {#if invited.length === 0}
        <p class="text-xs text-ink-muted">Nobody has joined through your link yet.</p>
      {:else}
        <ul class="min-h-16 overflow-auto text-xs">
          {#each invited as player, index (index)}
            <li class="flex justify-between gap-2 border-t border-line py-1.5 first:border-t-0">
              <span class="min-w-0 truncate">{player.name ?? 'Character not created yet'}</span>
              <span class="text-ink-muted tabular-nums">{formatDate(player.atMs)}</span>
            </li>
          {/each}
        </ul>
        {#if view.invitedTotal > invited.length}
          <p class="text-[11px] text-ink-muted">Showing the {invited.length} most recent.</p>
        {/if}
      {/if}
    {/if}

    <div class="flex justify-end">
      <button type="button" class={BUTTON} onclick={onClose}>Close</button>
    </div>
  </div>
</div>
